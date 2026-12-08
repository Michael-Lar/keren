/**
 * The /study survey (a hidden page for Keren's exhibition): storage and rules.
 * The pages themselves are static files in public/study and public/studystatistics;
 * app/api/study/route.ts calls into this.
 *
 * Only counters are stored (Upstash Redis): per image, yes/no counts and the
 * certainty ratings; plus the set of anonymous browser ids that have submitted.
 * Which images are really manipulated is not stored anywhere.
 */
import { Redis } from "@upstash/redis";

/** Number of photos: public/study/images/001.jpg … 012.jpg */
export const IMAGE_COUNT = 12;
export const IDS = Array.from({ length: IMAGE_COUNT }, (_, i) => String(i + 1).padStart(3, "0"));

/** How long one statistics read is shared by every viewer (the page refreshes every 15 s). */
const STATS_TTL_MS = 15_000;

const imageKey = (id: string) => `study:img:${id}`;
const PARTICIPANTS = "study:participants";

export interface ImageStats {
  n: number;
  pctManipulated: number;
  pctUnmanipulated: number;
  avgConfidence: number;
  /** How many people chose certainty 1, 2, 3, 4, 5 */
  distribution: number[];
}

interface Answer {
  id: string;
  manipulated: boolean;
  confidence: number;
}

export interface Result {
  status: number;
  body: unknown;
}

let redis: Redis | undefined;
function db(): Redis {
  // Vercel's Upstash integration sets KV_REST_API_*; a direct Upstash setup sets UPSTASH_REDIS_REST_*
  redis ??= new Redis({
    url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "",
    token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "",
  });
  return redis;
}

// Kept in memory between requests on the same server instance, so a statistics
// screen left open all day costs almost no database reads.
let statsCache: { at: number; data: Record<string, ImageStats> } | undefined;
const knownParticipants = new Set<string>();

const validId = (v: unknown): v is string => typeof v === "string" && v.length >= 8 && v.length <= 64;

async function readStats(): Promise<Record<string, ImageStats>> {
  if (statsCache && Date.now() - statsCache.at < STATS_TTL_MS) return statsCache.data;

  const pipe = db().pipeline();
  IDS.forEach((id) => pipe.hgetall(imageKey(id)));
  const rows = (await pipe.exec()) as (Record<string, unknown> | null)[];

  const data: Record<string, ImageStats> = {};
  IDS.forEach((id, i) => {
    const r = rows[i] ?? {};
    const num = (k: string) => Number(r[k] ?? 0);
    const yes = num("yes");
    const no = num("no");
    const n = yes + no;
    const pctManipulated = n ? Math.round((yes / n) * 100) : 0;
    data[id] = {
      n,
      pctManipulated,
      pctUnmanipulated: n ? 100 - pctManipulated : 0,
      avgConfidence: n ? Math.round((num("confSum") / n) * 10) / 10 : 0,
      distribution: [1, 2, 3, 4, 5].map((k) => num(`c${k}`)),
    };
  });
  statsCache = { at: Date.now(), data };
  return data;
}

/** Statistics are shown only to browsers that finished the study, or with the admin key. */
async function canViewStats(voterId: string | null, key: string | null): Promise<boolean> {
  const adminKey = process.env.STUDY_ADMIN_KEY;
  if (adminKey && key === adminKey) return true;
  if (!validId(voterId)) return false;
  if (knownParticipants.has(voterId)) return true;
  const member = (await db().sismember(PARTICIPANTS, voterId)) === 1;
  if (member) knownParticipants.add(voterId);
  return member;
}

function parseSubmission(body: unknown): { voterId: string; answers: Answer[] } | null {
  if (!body || typeof body !== "object") return null;
  const { voterId, answers } = body as { voterId?: unknown; answers?: unknown };
  if (!validId(voterId) || !Array.isArray(answers) || answers.length !== IDS.length) return null;
  const seen = new Set<string>();
  for (const a of answers as Partial<Answer>[]) {
    if (!a || typeof a.id !== "string" || !IDS.includes(a.id) || seen.has(a.id)) return null;
    if (typeof a.manipulated !== "boolean") return null;
    if (!Number.isInteger(a.confidence) || a.confidence! < 1 || a.confidence! > 5) return null;
    seen.add(a.id);
  }
  return { voterId, answers: answers as Answer[] };
}

export async function handleGet(params: URLSearchParams): Promise<Result> {
  if (params.get("meta")) return { status: 200, body: { ids: IDS } };
  if (params.get("stats")) {
    if (!(await canViewStats(params.get("voterId"), params.get("key")))) {
      return { status: 403, body: { error: "Complete the study first" } };
    }
    return { status: 200, body: await readStats() };
  }
  return { status: 400, body: { error: "Bad request" } };
}

export async function handlePost(body: unknown): Promise<Result> {
  const submission = parseSubmission(body);
  if (!submission) return { status: 400, body: { error: "Invalid submission" } };

  // One submission per browser id: SADD returns 1 only the first time
  const added = await db().sadd(PARTICIPANTS, submission.voterId);
  if (added !== 1) return { status: 409, body: { error: "Already submitted" } };

  const pipe = db().pipeline();
  for (const a of submission.answers) {
    pipe.hincrby(imageKey(a.id), a.manipulated ? "yes" : "no", 1);
    pipe.hincrby(imageKey(a.id), "confSum", a.confidence);
    pipe.hincrby(imageKey(a.id), `c${a.confidence}`, 1);
  }
  await pipe.exec();

  knownParticipants.add(submission.voterId);
  statsCache = undefined; // so this person sees their own answers counted
  return { status: 200, body: { ok: true } };
}

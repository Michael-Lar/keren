import { handleGet, handlePost, type Result } from "@/lib/study";

/** API for the hidden /study pages (see lib/study.ts). Never cached. */
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store" };

async function respond(run: () => Promise<Result>): Promise<Response> {
  try {
    const r = await run();
    return Response.json(r.body, { status: r.status, headers });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Server error" }, { status: 500, headers });
  }
}

export function GET(request: Request) {
  return respond(() => handleGet(new URL(request.url).searchParams));
}

export function POST(request: Request) {
  return respond(async () => handlePost(await request.json().catch(() => null)));
}

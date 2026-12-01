import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Link-preview image size (Open Graph standard). */
export const OG_SIZE = { width: 1200, height: 630 };

const fontFile = (pkg: string, file: string) =>
  readFile(join(process.cwd(), "node_modules/@fontsource", pkg, "files", file));

interface ShareImageOptions {
  /** A photo path from the config, e.g. "/photos/analog/people/01-….jpg". */
  photo: string;
  title: string;
  /** Small caps line under the title, e.g. "Analog · Keren Lifschitz". */
  subtitle: string;
  /** CSS object-position for cropping the photo, e.g. "center 30%" for a portrait. */
  focus?: string;
}

/**
 * The site's link-preview card: a photo, darkened at the bottom, with the title
 * in Cormorant and a DM Mono caption, matching the site's type.
 */
export async function shareImage({ photo, title, subtitle, focus = "center" }: ShareImageOptions) {
  const [image, cormorant, dmMono] = await Promise.all([
    readFile(join(process.cwd(), "public", photo), "base64"),
    fontFile("cormorant-garamond", "cormorant-garamond-latin-300-normal.woff"),
    fontFile("dm-mono", "dm-mono-latin-400-normal.woff"),
  ]);

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", position: "relative", background: "#111111" }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img
          src={`data:image/jpeg;base64,${image}`}
          width={OG_SIZE.width}
          height={OG_SIZE.height}
          style={{ position: "absolute", top: 0, left: 0, objectFit: "cover", objectPosition: focus }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: OG_SIZE.width,
            height: OG_SIZE.height,
            backgroundImage: "linear-gradient(to top, rgba(17,17,17,0.92) 0%, rgba(17,17,17,0.62) 38%, rgba(17,17,17,0) 72%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 72,
            right: 72,
            bottom: 64,
            display: "flex",
            flexDirection: "column",
            color: "#f5f1eb",
            textShadow: "0 2px 18px rgba(0,0,0,0.6)",
          }}
        >
          <div style={{ fontFamily: "Cormorant", fontSize: 96, lineHeight: 1, letterSpacing: "0.02em" }}>{title}</div>
          <div
            style={{
              marginTop: 24,
              fontFamily: "DM Mono",
              fontSize: 22,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#c2c2c2",
            }}
          >
            {subtitle}
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Cormorant", data: cormorant, weight: 300, style: "normal" },
        { name: "DM Mono", data: dmMono, weight: 400, style: "normal" },
      ],
    }
  );
}

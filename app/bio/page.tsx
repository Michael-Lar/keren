import { siteConfig } from "@/content/portfolio.config";
import FadeImage from "@/components/FadeImage";

export const metadata = { title: "Bio" };

export default function BioPage() {
  const { name, bio, contact } = siteConfig;
  const [firstName, ...rest] = name.split(" ");

  return (
    <main className="page">
      <div className="bio-grid">
        <div className="bio-portrait">
          <FadeImage
            src={bio.image}
            alt={name}
            fill
            sizes="(max-width: 767px) 100vw, 450px"
            quality={85}
            preload
          />
        </div>

        <div>
          <h1 className="page-title bio-title">
            <em>{firstName}</em> {rest.join(" ")}
          </h1>

          <div className="prose">
            {bio.paragraphs.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>

          <hr className="rule" />

          <div className="contact-links">
            <a href={`mailto:${contact.email}`} className="link">
              {contact.email}
            </a>
            <a
              href={`https://instagram.com/${contact.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
              className="link"
            >
              @{contact.instagram}
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}

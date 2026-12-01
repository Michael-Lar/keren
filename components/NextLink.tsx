import Link from "next/link";

/** "Next / Places →" at the end of a gallery, so visitors can keep going without scrolling back up. */
export default function NextLink({ href, title }: { href: string; title: string }) {
  return (
    <Link href={href} className="next-link">
      <span className="label">Next</span>
      <span className="next-link-title">
        {title}
        <span aria-hidden="true">→</span>
      </span>
    </Link>
  );
}

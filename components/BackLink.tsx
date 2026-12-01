import Link from "next/link";

/** "← Analog" style link back to the parent page. */
export default function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="label link back-link">
      <span aria-hidden="true">←</span>
      {label}
    </Link>
  );
}

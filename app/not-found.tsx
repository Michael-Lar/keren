import Link from "next/link";

export const metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <main className="page page-center">
      <span className="label">404</span>
      <h1 className="page-title">This page doesn’t exist</h1>
      <Link href="/" className="label link back-link" style={{ marginTop: "0.5rem" }}>
        <span aria-hidden="true">←</span>
        Home
      </Link>
    </main>
  );
}

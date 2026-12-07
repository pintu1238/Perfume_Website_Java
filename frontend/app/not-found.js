import Link from "next/link";

export default function NotFound() {
  return (
    <div className="empty-page">
      <p className="eyebrow">404</p>
      <h1>This page has left the atelier.</h1>
      <Link className="btn btn-light" href="/">Back home</Link>
    </div>
  );
}

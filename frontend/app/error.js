"use client";

export default function ErrorPage({ reset }) {
  return (
    <div className="empty-page">
      <p className="eyebrow">Error</p>
      <h1>Something went wrong.</h1>
      <button type="button" className="btn btn-light" onClick={reset}>Try again</button>
    </div>
  );
}

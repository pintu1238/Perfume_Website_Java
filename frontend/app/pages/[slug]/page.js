"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "../../../lib/api";
import { asFaqs, normalizePage } from "../../../lib/normalize";
import Accordion from "../../../components/Accordion";

export default function ContentPage() {
  const params = useParams();
  const slug = String(params.slug || "");
  const [page, setPage] = useState(null);
  const [faqs, setFaqs] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancel = false;
    setStatus("loading");
    (async () => {
      try {
        const data = await api(`/api/pages/${encodeURIComponent(slug)}`);
        const next = normalizePage(data);
        let questions = [];
        if (slug === "faq") {
          const faqData = await api("/api/faqs");
          questions = asFaqs(faqData);
        }
        if (cancel) return;
        setPage(next);
        setFaqs(questions);
        setStatus("ready");
        if (next?.title) document.title = `${next.title} · ORVIANE`;
      } catch (err) {
        if (cancel) return;
        setError(err.message || "This page could not be loaded.");
        setStatus(err.status === 404 ? "missing" : "error");
      }
    })();
    return () => {
      cancel = true;
    };
  }, [slug]);

  if (status === "loading") {
    return <div className="wrap page-pad"><p className="muted">Loading…</p></div>;
  }

  if (status === "missing") {
    return (
      <div className="empty-page">
        <p className="eyebrow">404</p>
        <h1>This page is not in the house.</h1>
        <Link className="btn btn-light" href="/">Back home</Link>
      </div>
    );
  }

  if (status === "error" || !page) {
    return (
      <div className="empty-page">
        <h1>We could not open this page.</h1>
        <p className="lede">{error}</p>
      </div>
    );
  }

  return (
    <div className="wrap page-pad prose-page">
      <p className="eyebrow">ORVIANE</p>
      <h1 className="display">{page.title}</h1>
      {page.subtitle ? <p className="lede">{page.subtitle}</p> : null}
      {page.html ? <div className="prose" dangerouslySetInnerHTML={{ __html: page.html }} /> : null}
      {slug === "faq" && faqs.length > 0 && (
        <Accordion items={faqs.map((faq) => ({ title: faq.q, body: faq.a }))} initial={0} />
      )}
    </div>
  );
}

"use client";

import { useState } from "react";

export default function Accordion({ items, initial = -1 }) {
  const [open, setOpen] = useState(initial);

  return (
    <div className="accordion">
      {items.map((item, index) => {
        const expanded = open === index;
        return (
          <div className={expanded ? "acc open" : "acc"} key={item.title || item.q || index}>
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setOpen(expanded ? -1 : index)}
            >
              <span>{item.title || item.q}</span>
              <span className="acc-mark" aria-hidden="true">{expanded ? "–" : "+"}</span>
            </button>
            {expanded && (
              <div className="acc-panel">
                <p>{item.body || item.a}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { SALE_END } from "../lib/site";

function parts(target) {
  const diff = Math.max(0, new Date(target).getTime() - Date.now());
  const total = Math.floor(diff / 1000);
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return { d: pad(days), h: pad(hours), m: pad(minutes), s: pad(seconds) };
}

export default function Countdown({ label = "Sale ends in" }) {
  const [time, setTime] = useState(() => parts(SALE_END));

  useEffect(() => {
    const tick = () => setTime(parts(SALE_END));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="countdown" role="timer" aria-label={`${label} ${time.d} days ${time.h} hours ${time.m} minutes ${time.s} seconds`}>
      <span className="countdown-label">{label}</span>
      <span className="countdown-units">
        <Unit value={time.d} suffix="d" />
        <Unit value={time.h} suffix="h" />
        <Unit value={time.m} suffix="m" />
        <Unit value={time.s} suffix="s" seconds />
      </span>
    </div>
  );
}

function Unit({ value, suffix, seconds = false }) {
  return (
    <span className="count-unit">
      <span className={seconds ? "digit digit-sec" : "digit"}>{value}</span>
      <span className="count-suffix">{suffix}</span>
    </span>
  );
}

"use client";

import Countdown from "./Countdown";

export default function AnnouncementBar() {
  return (
    <section className="announce" aria-label="ORVIANE SEASON SALE — Sale ends in">
      <div className="announce-inner">
        <p className="announce-promo">
          <span className="announce-dot" aria-hidden="true" />
          <span>ORVIANE SEASON SALE</span>
        </p>
        <Countdown />
      </div>
    </section>
  );
}

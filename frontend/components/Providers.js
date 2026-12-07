"use client";

import AnnouncementBar from "./AnnouncementBar";
import Header from "./Header";
import Footer from "./Footer";
import CartDrawer from "./CartDrawer";
import { CartProvider } from "./CartProvider";

export default function Providers({ children }) {
  return (
    <CartProvider>
      <div className="site">
        <div className="topbar">
          <AnnouncementBar />
          <Header />
        </div>
        <main id="main">{children}</main>
        <Footer />
        <CartDrawer />
      </div>
    </CartProvider>
  );
}

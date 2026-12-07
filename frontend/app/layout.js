import "./globals.css";
import "./chrome-match.css";
import "./home-match.css";
import "./pdp-match.css";
import { Jost } from "next/font/google";
import Providers from "../components/Providers";

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata = {
  title: "ORVIANE",
  description: "Luxury eau de parfum, discovery sets, and layered signatures — boutique craft for every evening.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={jost.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "CaterPro | Book trusted caterers for every occasion",
    template: "%s | CaterPro",
  },
  description:
    "CaterPro connects you with verified catering partners across Bangladesh. Compare fixed-price packages, see every dish on the menu, book in minutes and pay only after your event.",
  keywords: ["catering", "Bangladesh", "wedding catering", "corporate catering", "event food", "Dhaka caterer"],
  openGraph: {
    title: "CaterPro: catering, sorted.",
    description: "Compare fixed-price catering packages, book in minutes and pay after your event.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#fbf7f0",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${fraunces.variable} ${manrope.variable} scroll-smooth`}>
      <body className="flex min-h-dvh flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

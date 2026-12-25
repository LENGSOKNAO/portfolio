import { Geist, Geist_Pixel } from "next/font/google";
import "./globals.css";
import { profile, hero } from "./data";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const pixel = Geist_Pixel({ subsets: ["latin"], variable: "--font-pixel", adjustFontFallback: false });

export const metadata = {
  title: `${profile.name} | ${profile.role}`,
  description: hero.description,
};

export const viewport = { themeColor: "#030305" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geist.variable} ${pixel.variable}`}>
      <body>{children}</body>
    </html>
  );
}

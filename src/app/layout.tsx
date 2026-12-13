import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "L'ATELIER FLORA | Bakı Gül & Hədiyyə Butiki",
  description: "Özəl anlarınız üçün dizayner buketləri və lüks hədiyyə qutuları",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="az" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="bg-cream text-ink font-sans antialiased selection:bg-forest selection:text-cream">
        {children}
      </body>
    </html>
  );
}
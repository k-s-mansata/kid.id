import type { Metadata, Viewport } from "next";
import { Onest, Source_Serif_4, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/ToastAndConfirm";
import { ServiceWorker } from "@/components/ui/ServiceWorker";

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://kidid-prototype.web.app"),
  title: "KID.ID — Pediatric Health & Document Wallet",
  description:
    "Your child's health, vaccinations, emergency card, medicines, and documents — in one local-first, encrypted place readable by a doctor in any country.",
  applicationName: "KID.ID",
  appleWebApp: {
    capable: true,
    title: "KID.ID",
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    siteName: "KID.ID",
    title: "KID.ID — Your child's health, readable in any country",
    description:
      "Vaccinations, multilingual emergency card, local medicine equivalents and documents. Private and encrypted on your device.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "KID.ID — Your child's health, readable in any country",
    description:
      "Vaccinations, multilingual emergency card, local medicine equivalents and documents. Private and encrypted on your device.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f4f7f6",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${onest.variable} ${sourceSerif.variable} ${jetbrainsMono.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-[var(--bg-paper)] text-[var(--ink-body)] selection:bg-[var(--teal-100)] selection:text-[var(--ink-primary)]">
        <ToastProvider>{children}</ToastProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}

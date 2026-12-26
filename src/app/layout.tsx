import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { OrdersProvider } from "@/components/orders-provider";
import "./globals.css";

const schibsted = Schibsted_Grotesk({ variable: "--font-schibsted", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Sales | Pannier & Post", template: "%s | Pannier & Post" },
  description: "Sample project: a sales dashboard for a made-up online shop, built with Next.js and TypeScript.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={schibsted.variable}>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <OrdersProvider>{children}</OrdersProvider>
        <footer className="mx-auto mt-auto w-full max-w-6xl px-5 pt-16 pb-8 text-sm text-ink-soft sm:px-8">
          Sample project by Shendy Pratama. The shop, its customers and all numbers are made up. Changes reset when you
          reload the page.
        </footer>
      </body>
    </html>
  );
}

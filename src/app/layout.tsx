import type { Metadata } from "next";
import { Geist } from "next/font/google";
import type { ReactNode } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { OrdersProvider } from "@/components/orders-provider";
import { THEME_SCRIPT } from "@/components/theme-toggle";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: { default: "Sales | Pannier & Post", template: "%s | Pannier & Post" },
  description: "Sample project: a sales dashboard for a made-up online shop, built with Next.js and shadcn/ui.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={geist.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="antialiased">
        <OrdersProvider>
          <TooltipProvider>
            <SidebarProvider>
              <AppSidebar />
              <SidebarInset className="min-w-0">
                {children}
                <footer className="mt-auto px-4 py-4 text-xs text-muted-foreground lg:px-6">
                  Sample project by Shendy Pratama. The shop, its customers and all numbers are made up. Changes reset
                  when you reload the page.
                </footer>
              </SidebarInset>
            </SidebarProvider>
          </TooltipProvider>
        </OrdersProvider>
      </body>
    </html>
  );
}

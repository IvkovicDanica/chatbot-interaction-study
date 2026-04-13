import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/layout/StoreProvider";
import { Header } from "@/components/layout/Header";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { ExperimentFlow } from "@/components/experiment/ExperimentFlow";
import { LanguageProvider } from "@/lib/LanguageContext";
import { LanguageBar } from "@/components/layout/LanguageBar";

export const metadata: Metadata = {
  title: "TechMart - Electronics Store",
  description: "Find the best laptops, smartphones, and headphones",
  viewport: "width=device-width, initial-scale=1",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <LanguageProvider>
          <LanguageBar />
          <StoreProvider>
            <ExperimentFlow
              chatWidget={<ChatWidget />}
            >
              <Header />
              <main className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-4 sm:py-6">{children}</main>
            </ExperimentFlow>
          </StoreProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

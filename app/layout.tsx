import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Cron Monitor", description: "Track and monitor cron job executions" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className="bg-gray-950 text-white min-h-screen">{children}</body></html>;
}

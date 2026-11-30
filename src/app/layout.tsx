import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { NuqsAdapter } from "nuqs/adapters/next";

import { TRPCReactProvider } from "@/trpc/client";
import { SmoothScroll } from "@/components/motion/smooth-scroll";

const inter = Inter({
  subsets: ["latin"],
});


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <NuqsAdapter>
      <TRPCReactProvider>
        <html lang="en">
          <body
            className={`${inter.className}  antialiased`}
          >
            <Toaster />
            <SmoothScroll>{children}</SmoothScroll>
          </body>
        </html>
      </TRPCReactProvider>
    </NuqsAdapter>
  );
}

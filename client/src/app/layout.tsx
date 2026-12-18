import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import localFont from "next/font/local";
import "./globals.css";

const agamtoh = localFont({
  variable: "--font-agamtoh",
  src: "../fonts/Agamtoh.ttf",
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Canvas",
  description: "A drawing canvas you can pan, zoom and rotate",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${agamtoh.variable} ${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className={"min-h-full flex flex-col"}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}

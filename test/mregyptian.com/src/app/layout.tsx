import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mregyptian.com"),
  title: {
    default: "MrEgyptian — Software Engineer & Full-Stack Developer",
    template: "%s | MrEgyptian",
  },
  description:
    "Software engineering, full-stack web development, Node.js, Python automation, Linux, and practical technical solutions by MrEgyptian.",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "MrEgyptian",
    title: "MrEgyptian — Software Engineer & Full-Stack Developer",
    description:
      "Software engineering, full-stack web development, Node.js, Python automation, Linux, and practical technical solutions by MrEgyptian.",
  },
  twitter: {
    card: "summary",
    title: "MrEgyptian — Software Engineer & Full-Stack Developer",
    description:
      "Software engineering, full-stack web development, Node.js, Python automation, Linux, and practical technical solutions by MrEgyptian.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {children}
      </body>
    </html>
  );
}

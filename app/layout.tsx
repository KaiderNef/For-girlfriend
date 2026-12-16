import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gửi em ❤️",
  description: "Little gift for you",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  );
}
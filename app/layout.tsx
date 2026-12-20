import type { Metadata, Viewport } from "next";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource-variable/jetbrains-mono";

import "./globals.css";

export const metadata: Metadata = {
  title: "Цифровой паспорт программного продукта",
  description:
    "Паспорт программного продукта: шесть разделов, источники данных, оценка готовности к передаче, аналитическое заключение и экспорт в PDF.",
  applicationName: "Паспорт ПО",
  openGraph: {
    title: "Цифровой паспорт программного продукта",
    description:
      "Соберите паспорт по ссылке на GitHub: шесть разделов, источники, оценка готовности и PDF.",
    type: "website",
    locale: "ru_RU",
    siteName: "Паспорт ПО",
  },
  twitter: {
    card: "summary",
    title: "Цифровой паспорт программного продукта",
    description:
      "Шесть разделов паспорта, источники данных, аналитическое заключение и экспорт в PDF.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f6f3ec",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}

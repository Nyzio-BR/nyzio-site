import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Manrope, Sora } from "next/font/google";
import "./globals.css";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  weight: ["500", "600", "700"],
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://nyzio.com.br"),
  title: "Nyzio — Fábrica de software em cloud | Lançamento 6 de março de 2027",
  description:
    "A Nyzio constrói software novo e assume a manutenção do que você já tem, dentro da sua conta de cloud e do seu GitHub. Acesso antecipado abre em 6 de março de 2027. Entre na lista de espera e seja um dos primeiros.",
  alternates: {
    canonical: "https://nyzio.com.br/",
    languages: {
      "pt-BR": "https://nyzio.com.br/",
      en: "https://nyzio.com.br/",
      es: "https://nyzio.com.br/",
    },
  },
  openGraph: {
    title: "Nyzio — Fábrica de software em cloud",
    description:
      "Construímos o software novo. E cuidamos do que você já tem. Acesso antecipado em 6 de março de 2027 — entre na lista de espera.",
    url: "https://nyzio.com.br/",
    siteName: "Nyzio",
    locale: "pt_BR",
    alternateLocale: ["en_US", "es_ES"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nyzio — Fábrica de software em cloud",
    description:
      "Acesso antecipado em 6 de março de 2027. Entre na lista de espera e seja um dos primeiros.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Nyzio",
  url: "https://nyzio.com.br",
  description:
    "Fábrica de software em cloud. Constrói projetos novos e assume a manutenção de projetos existentes, dentro da conta de cloud e do GitHub do cliente.",
  email: "contato@nyzio.com.br",
  sameAs: ["https://github.com/Nyzio-BR"],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body
        className={`${sora.variable} ${manrope.variable} ${jetBrainsMono.variable}`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}

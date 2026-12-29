import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

/**
 * Polices AUTO-HÉBERGÉES (`next/font/local`) : COOP/COEP interdit toute
 * ressource externe, et l'app démarre sans réseau. Couple de Total Chess
 * (docs/redesign/direction.md) : Host Grotesk (titres, texte) et Roboto
 * Condensed (notation, évaluations, Elo, étiquettes — chiffres tabulaires).
 * Licences OFL à côté des fichiers.
 */
const hostGrotesk = localFont({
  src: [
    { path: "./fonts/host-grotesk-latin-wght.woff2", weight: "300 800", style: "normal" },
    { path: "./fonts/host-grotesk-latin-wght-italic.woff2", weight: "300 800", style: "italic" },
  ],
  variable: "--font-host-grotesk",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

const robotoCondensed = localFont({
  src: "./fonts/roboto-condensed-latin-wght.woff2",
  variable: "--font-roboto-condensed",
  weight: "100 900",
  display: "swap",
  fallback: ["Arial Narrow", "Arial", "sans-serif"],
});

export const viewport: Viewport = { themeColor: "#c80d28" };

export const metadata: Metadata = {
  title: { default: "Chess Trainer", template: "%s · Chess Trainer" },
  description: "Entraîneur d'échecs : analyse tes parties, révise tes erreurs.",
};

/**
 * Racine : polices et document seulement. L'habillage de l'application (moteur,
 * synchro, navigation) vit dans `(app)/layout.tsx`, derrière `requireUser()`.
 * `(public)` regroupe /connexion et /confidentialite.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${hostGrotesk.variable} ${robotoCondensed.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}

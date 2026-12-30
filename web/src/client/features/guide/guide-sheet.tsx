"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { BookOpen, CalendarClock, ChartLine, ChessKnight, ChevronRight, GraduationCap, Layers, ListOrdered, Shield, Sun, type LucideIcon } from "lucide-react";
import { cx } from "@/components/ui/cx";
import { isSectionActive } from "@/components/ui/section-switcher";
import { Sheet } from "@/components/ui/sheet";

interface GuideEntry {
  goal: string;
  href: string;
  place: string;
  detail: string;
  icon: LucideIcon;
}

/** Une envie → un seul endroit. L'ordre suit une semaine type : séance, partie, analyse, puis le reste. */
const GUIDE: readonly GuideEntry[] = [
  { goal: "Savoir quoi faire aujourd'hui", href: "/", place: "Aujourd'hui", detail: "Quelques exercices tirés de tes parties. Commence par là.", icon: Sun },
  { goal: "Jouer une partie", href: "/jouer", place: "Jouer", detail: "Un bot à ton niveau, un coach qui commente tes coups.", icon: ChessKnight },
  { goal: "Comprendre une partie jouée", href: "/parties", place: "Mes parties", detail: "Ouvre une partie : elle est analysée coup par coup.", icon: ListOrdered },
  { goal: "Ne plus refaire mes erreurs", href: "/entrainer", place: "Réviser", detail: "Tes erreurs reviennent en cartes, au bon moment.", icon: Layers },
  { goal: "Apprendre une ouverture", href: "/ouvertures", place: "Ouvertures", detail: "Un cours commenté, puis la ligne à rejouer de mémoire.", icon: BookOpen },
  { goal: "Reconnaître les patterns", href: "/apprendre", place: "Académie", detail: "Fourchette, mat du couloir… Un cours court, puis des rappels pour ne pas oublier.", icon: GraduationCap },
  { goal: "Éviter les pièges d'ouverture", href: "/pieges", place: "Pièges", detail: "La position piégée arrive : à toi de trouver la réponse.", icon: Shield },
  { goal: "Suivre un plan de longue durée", href: "/programme", place: "Programme", detail: "Une leçon par jour : le coach montre, tu joues.", icon: CalendarClock },
  { goal: "Voir si je progresse", href: "/rapport", place: "Progrès", detail: "Trois onglets : ton jeu, la pendule, tes ouvertures.", icon: ChartLine },
];

const CONFUSIONS: readonly { terms: string; answer: string }[] = [
  { terms: "Réviser ou Académie ?", answer: "Réviser reprend tes erreurs. L'Académie t'apprend un pattern, puis te le remontre avant que tu l'oublies." },
  { terms: "Séance du jour ou Réviser ?", answer: "La séance choisit pour toi ce qui compte le plus aujourd'hui et l'enchaîne. Réviser te laisse choisir le type d'erreur." },
  { terms: "Cours ou Drill ?", answer: "Le cours explique une ouverture. Le drill te la fait rejouer de mémoire." },
  { terms: "Séance du jour ou Programme ?", answer: "La séance s'adapte à tes parties. Le Programme enseigne une idée par jour, dans l'ordre, sur 36 semaines." },
];

/** « Où aller ? » : le guide de l'application, ouvert depuis l'en-tête ou l'accueil. */
export function GuideSheet({ trigger }: { trigger: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen} trigger={trigger} title="Que veux-tu faire ?" description="Choisis ton envie : chacune mène à un seul endroit.">
      <ul className="-mx-2 space-y-1">
        {GUIDE.map(({ goal, href, place, detail, icon: Icon }) => {
          const here = href === "/" ? pathname === "/" : isSectionActive(href, pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                aria-current={here ? "page" : undefined}
                className={cx("flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors", here ? "bg-accent/6" : "hover:bg-surface-muted")}
              >
                <span aria-hidden="true" className={cx("inline-flex size-10 shrink-0 items-center justify-center rounded-full", here ? "bg-accent text-accent-foreground" : "bg-surface-muted text-accent")}>
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-foreground">{goal}</span>
                  <span className="block text-sm text-foreground-muted">
                    <span className="font-medium text-accent">{here ? "Tu es ici" : place}</span> · {detail}
                  </span>
                </span>
                <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-foreground-subtle" />
              </Link>
            </li>
          );
        })}
      </ul>

      <h3 className="mt-6 font-display text-lg font-bold">À ne pas confondre</h3>
      <dl className="mt-2 divide-y divide-border">
        {CONFUSIONS.map(({ terms, answer }) => (
          <div key={terms} className="py-2.5">
            <dt className="text-sm font-semibold text-foreground">{terms}</dt>
            <dd className="mt-0.5 text-sm text-foreground-muted">{answer}</dd>
          </div>
        ))}
      </dl>
    </Sheet>
  );
}

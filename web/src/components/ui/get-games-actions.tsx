import { ChessKnight, Link2 } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

/**
 * Sortie d'un écran vide faute de parties. `play` : une partie contre un bot
 * suffit aussi ; sinon l'écran ne vit que des parties importées.
 */
export function GetGamesActions({ play = false }: { play?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      {play && (
        <ButtonLink href="/jouer" variant="primary" data-primary-action>
          <ChessKnight aria-hidden="true" />
          Jouer une partie
        </ButtonLink>
      )}
      <ButtonLink href="/plus" variant={play ? "secondary" : "primary"} data-primary-action={play ? undefined : true}>
        <Link2 aria-hidden="true" />
        Lier mon compte
      </ButtonLink>
    </div>
  );
}

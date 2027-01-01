"use client";

import { ArrowRight, CircleCheck, X } from "lucide-react";
import { ButtonLink } from "./button";

export interface ToastProps {
  message: string;
  /** Ce qu'on peut faire tout de suite ; referme la notification. */
  action?: { href: string; label: string };
  onDismiss: () => void;
}

/** Notification transitoire, au-dessus de la barre de navigation mobile. */
export function Toast({ message, action, onDismiss }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-slide-up-in fixed right-4 bottom-[calc(var(--tabbar-h)+16px)] left-4 z-50 flex items-start gap-3 rounded-lg border border-border-strong bg-surface px-4 py-3 shadow-[var(--shadow-overlay)] sm:left-auto sm:max-w-sm md:bottom-6"
    >
      <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
      <div className="min-w-0 flex-1 space-y-3">
        <p className="text-sm text-foreground">{message}</p>
        {action && (
          <ButtonLink href={action.href} variant="primary" onClick={onDismiss}>
            {action.label}
            <ArrowRight aria-hidden="true" />
          </ButtonLink>
        )}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Fermer la notification"
        className="-m-2 inline-flex size-9 items-center justify-center rounded-md text-foreground-muted hover:text-foreground"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}

import type { ComponentType, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Labelled form field with an optional leading icon and an error message linked for screen readers. */
export function FormField({
  id,
  label,
  required = false,
  error,
  hint,
  icon: Icon,
  className,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string | undefined;
  hint?: string | undefined;
  icon?: ComponentType<{ className?: string }> | undefined;
  className?: string | undefined;
  children: ReactNode;
}) {
  return (
    <div className={cn("group flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}{" "}
        {required ? (
          <span className="text-cyan" aria-hidden>
            *
          </span>
        ) : (
          <span className="text-xs font-normal text-muted-foreground">(optional)</span>
        )}
      </label>
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-4 top-3.5 z-10 size-5 text-muted-foreground transition-colors group-focus-within:text-cyan" />
        )}
        {children}
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export const fieldClass = (hasIcon: boolean, invalid: boolean) =>
  cn(
    "h-12 rounded-xl border-border bg-background/40 transition-all hover:border-primary/60 focus-visible:border-primary focus-visible:shadow-glow",
    hasIcon && "pl-12",
    invalid && "border-destructive",
  );

export const describedBy = (id: string, error?: string, hint?: string) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;

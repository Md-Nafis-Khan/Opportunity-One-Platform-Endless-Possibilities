
import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  eyebrow?: string;
};

// The PageHeader component is a reusable header component that displays a title, an optional description, an optional action (like buttons or links), and an optional eyebrow (a small piece of text above the title). It uses Tailwind CSS classes for styling and layout.
export function PageHeader({
  title,
  description,
  action,
  eyebrow,
}: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl space-y-2">
        {eyebrow && (
          <p className="text-sm font-semibold tracking-wide text-primary">
            {eyebrow}
          </p>
        )}

        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {title}
        </h1>

        {description && (
          <p className="text-base leading-7 text-muted-foreground">
            {description}
          </p>
        )}
      </div>

      {action && (
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          {action}
        </div>
      )}
    </header>
  );
}

import * as React from "react";

import { cn } from "@/lib/utils";

type EmptyStateProps = {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
};

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "empty-panel flex flex-col items-center justify-center gap-3 rounded-xl border px-6 py-12 text-center",
        className,
      )}
    >
      {icon ? (
        <span
          className="empty-panel-icon flex size-11 items-center justify-center rounded-xl"
          aria-hidden="true"
        >
          {icon}
        </span>
      ) : null}
      <div className="space-y-1">
        <p className="font-bold">{title}</p>
        {description ? (
          <p className="text-muted-foreground mx-auto max-w-md text-sm">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

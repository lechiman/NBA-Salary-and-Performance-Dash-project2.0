"use client";

import { ReactNode } from "react";

interface CardProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  noPadding?: boolean;
}

export default function Card({
  title,
  subtitle,
  children,
  className = "",
  noPadding = false,
}: CardProps) {
  return (
    <div
      className={`rounded-xl border border-card-border bg-card-bg ${className}`}
    >
      {(title || subtitle) && (
        <div className="border-b border-card-border px-5 py-4">
          {title && <h3 className="text-sm font-semibold text-white">{title}</h3>}
          {subtitle && (
            <p className="mt-0.5 text-xs text-muted">{subtitle}</p>
          )}
        </div>
      )}
      <div className={noPadding ? "" : "p-5"}>{children}</div>
    </div>
  );
}

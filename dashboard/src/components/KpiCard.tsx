"use client";

import { ReactNode } from "react";

interface KpiCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: ReactNode;
  trend?: { value: string; positive: boolean };
}

export default function KpiCard({
  title,
  value,
  subtitle,
  icon,
  trend,
}: KpiCardProps) {
  return (
    <div className="rounded-xl border border-card-border bg-card-bg p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-muted uppercase tracking-wider">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold text-white">{value}</p>
          {subtitle && (
            <p className="mt-1 text-xs text-muted">{subtitle}</p>
          )}
          {trend && (
            <p
              className={`mt-1 text-xs font-medium ${
                trend.positive ? "text-success" : "text-danger"
              }`}
            >
              {trend.value}
            </p>
          )}
        </div>
        <div className="rounded-lg bg-accent/10 p-2.5 text-accent">
          {icon}
        </div>
      </div>
    </div>
  );
}

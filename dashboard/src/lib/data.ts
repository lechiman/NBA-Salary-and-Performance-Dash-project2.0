import Papa from "papaparse";
import type {
  PlayerPerformance,
  PlayerValue,
  TeamSalary,
  PlayerComparison,
} from "./types";

async function fetchCSV<T>(path: string): Promise<T[]> {
  const res = await fetch(path);
  const text = await res.text();
  const result = Papa.parse<T>(text, {
    header: true,
    dynamicTyping: true,
    skipEmptyLines: true,
  });
  return result.data;
}

export async function getPlayerPerformance(): Promise<PlayerPerformance[]> {
  return fetchCSV<PlayerPerformance>("/data/player_performance_salary_combined.csv");
}

export async function getPlayerValue(): Promise<PlayerValue[]> {
  return fetchCSV<PlayerValue>("/data/player_value_analysis.csv");
}

export async function getTeamSalary(): Promise<TeamSalary[]> {
  return fetchCSV<TeamSalary>("/data/team_salary_performance.csv");
}

export async function getPlayerComparison(): Promise<PlayerComparison[]> {
  return fetchCSV<PlayerComparison>("/data/player_season_comparison.csv");
}

export function formatSalary(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value}`;
}

export function formatNumber(value: number, decimals = 1): string {
  return value?.toFixed(decimals) ?? "N/A";
}

export function getValueColor(rating: string): string {
  switch (rating) {
    case "Elite Performance":
      return "#22c55e";
    case "Above Average":
      return "#3b82f6";
    case "Average":
      return "#eab308";
    case "Below Average":
      return "#f97316";
    case "Overpaid":
      return "#ef4444";
    default:
      return "#6b7280";
  }
}

export function getTierColor(tier: string): string {
  if (tier?.includes("Elite") || tier?.includes("Max")) return "#a855f7";
  if (tier?.includes("Star") || tier?.includes("High")) return "#3b82f6";
  if (tier?.includes("Starter") || tier?.includes("Mid")) return "#22c55e";
  if (tier?.includes("Role") || tier?.includes("Low")) return "#eab308";
  return "#6b7280";
}

export const TEAM_COLORS: Record<string, string> = {
  ATL: "#E03A3E",
  BOS: "#007A33",
  BRK: "#000000",
  CHA: "#1D1160",
  CHI: "#CE1141",
  CLE: "#860038",
  DAL: "#00538C",
  DEN: "#0E2240",
  DET: "#C8102E",
  GSW: "#1D428A",
  HOU: "#CE1141",
  IND: "#002D62",
  LAC: "#C8102E",
  LAL: "#552583",
  MEM: "#5D76A9",
  MIA: "#98002E",
  MIL: "#00471B",
  MIN: "#0C2340",
  NOP: "#0C2340",
  NYK: "#006BB6",
  OKC: "#007AC1",
  ORL: "#0077C0",
  PHI: "#006BB6",
  PHO: "#1D1160",
  POR: "#E03A3E",
  SAC: "#5A2D81",
  SAS: "#C4CED4",
  TOR: "#CE1141",
  UTA: "#002B5C",
  WAS: "#002B5C",
};

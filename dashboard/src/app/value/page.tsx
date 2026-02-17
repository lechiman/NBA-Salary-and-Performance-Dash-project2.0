"use client";

import { useEffect, useState, useMemo } from "react";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import Card from "@/components/Card";
import SeasonFilter from "@/components/SeasonFilter";
import DataTable from "@/components/DataTable";
import {
  getPlayerValue,
  formatSalary,
  formatNumber,
  getValueColor,
} from "@/lib/data";
import type { PlayerValue } from "@/lib/types";

export default function ValuePage() {
  const [data, setData] = useState<PlayerValue[]>([]);
  const [season, setSeason] = useState("2024-25");
  const [ratingFilter, setRatingFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPlayerValue().then((d) => {
      setData(d);
      setLoading(false);
    });
  }, []);

  const seasons = useMemo(
    () => [...new Set(data.map((p) => p.season))].sort().reverse(),
    [data]
  );

  const qualified = useMemo(
    () => data.filter((p) => p.season === season && p.games_played >= 40),
    [data, season]
  );

  const filtered = useMemo(
    () =>
      ratingFilter === "All"
        ? qualified
        : qualified.filter((p) => p.value_rating === ratingFilter),
    [qualified, ratingFilter]
  );

  const ratings = useMemo(
    () => ["All", ...new Set(qualified.map((p) => p.value_rating).filter(Boolean))],
    [qualified]
  );

  const ratingCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    qualified.forEach((p) => {
      if (p.value_rating) {
        counts[p.value_rating] = (counts[p.value_rating] || 0) + 1;
      }
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count, color: getValueColor(name) }))
      .sort((a, b) => b.count - a.count);
  }, [qualified]);

  const scatterSalaryVORP = useMemo(
    () =>
      filtered
        .filter((p) => p.salary > 0 && p.VORP !== null)
        .map((p) => ({
          x: p.salary / 1_000_000,
          y: p.VORP,
          z: p.WS,
          name: p.player_name,
          team: p.team,
          rating: p.value_rating,
          ppg: p.pg_points,
        })),
    [filtered]
  );

  const scatterSalaryWS = useMemo(
    () =>
      filtered
        .filter((p) => p.salary > 0 && p.WS > 0)
        .map((p) => ({
          x: p.salary / 1_000_000,
          y: p.WS,
          z: p.pg_points,
          name: p.player_name,
          team: p.team,
          rating: p.value_rating,
          ppg: p.pg_points,
        })),
    [filtered]
  );

  const topValueBySalaryPerVORP = useMemo(
    () =>
      [...qualified]
        .filter((p) => p.VORP > 0 && p.salary > 0)
        .sort((a, b) => {
          const aRatio = a.VORP / (a.salary / 1_000_000);
          const bRatio = b.VORP / (b.salary / 1_000_000);
          return bRatio - aRatio;
        })
        .slice(0, 20),
    [qualified]
  );

  const worstValue = useMemo(
    () =>
      [...qualified]
        .filter((p) => p.salary >= 10_000_000 && p.VORP < 1)
        .sort((a, b) => b.salary - a.salary)
        .slice(0, 15),
    [qualified]
  );

  const positionValue = useMemo(() => {
    const posMap: Record<string, { count: number; totalSalary: number; totalVORP: number; totalWS: number }> = {};
    qualified.forEach((p) => {
      const pos = p.position || "Unknown";
      if (!posMap[pos]) posMap[pos] = { count: 0, totalSalary: 0, totalVORP: 0, totalWS: 0 };
      posMap[pos].count++;
      posMap[pos].totalSalary += p.salary || 0;
      posMap[pos].totalVORP += p.VORP || 0;
      posMap[pos].totalWS += p.WS || 0;
    });
    return Object.entries(posMap)
      .map(([pos, d]) => ({
        position: pos,
        avgSalary: d.totalSalary / d.count,
        avgVORP: d.totalVORP / d.count,
        avgWS: d.totalWS / d.count,
        count: d.count,
      }))
      .filter((d) => d.count >= 5)
      .sort((a, b) => b.avgVORP - a.avgVORP);
  }, [qualified]);

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Value Analysis</h1>
          <p className="mt-1 text-sm text-muted">
            Salary efficiency, value ratings, and cost-per-production metrics
          </p>
        </div>
        <SeasonFilter seasons={seasons} selected={season} onChange={setSeason} />
      </div>

      <div className="flex flex-wrap gap-2">
        {ratings.map((r) => (
          <button
            key={r}
            onClick={() => setRatingFilter(r)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
              ratingFilter === r
                ? "text-white"
                : "bg-white/5 text-muted hover:bg-white/10"
            }`}
            style={
              ratingFilter === r
                ? {
                    backgroundColor:
                      r === "All" ? "#3b82f6" : getValueColor(r),
                  }
                : undefined
            }
          >
            {r}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {ratingCounts.map((r) => (
          <div
            key={r.name}
            className="rounded-xl border border-card-border bg-card-bg p-4"
          >
            <div className="flex items-center gap-2">
              <div
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: r.color }}
              />
              <span className="text-xs text-muted">{r.name}</span>
            </div>
            <p className="mt-2 text-xl font-bold text-white">{r.count}</p>
            <p className="text-[10px] text-muted">
              {((r.count / qualified.length) * 100).toFixed(1)}% of players
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card
          title="Salary vs VORP"
          subtitle="Color = value rating — find undervalued gems in the lower-right"
        >
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 10, bottom: 20, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  dataKey="x"
                  tickFormatter={(v) => `$${v}M`}
                  label={{ value: "Salary ($M)", position: "bottom", offset: 5, style: { fill: "#64748b", fontSize: 11 } }}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  label={{ value: "VORP", angle: -90, position: "insideLeft", style: { fill: "#64748b", fontSize: 11 } }}
                />
                <ZAxis type="number" dataKey="z" range={[20, 200]} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="rounded-lg border border-card-border bg-card-bg px-3 py-2 shadow-xl">
                        <p className="text-xs font-semibold text-white">{d.name}</p>
                        <p className="text-xs text-muted">{d.team}</p>
                        <p className="text-xs" style={{ color: getValueColor(d.rating) }}>
                          {d.rating}
                        </p>
                        <p className="text-xs text-accent">Salary: ${d.x.toFixed(1)}M</p>
                        <p className="text-xs text-success">VORP: {d.y.toFixed(1)}</p>
                        <p className="text-xs text-warning">PPG: {d.ppg.toFixed(1)}</p>
                      </div>
                    );
                  }}
                />
                <Scatter data={scatterSalaryVORP} fillOpacity={0.7}>
                  {scatterSalaryVORP.map((d, i) => (
                    <Cell key={i} fill={getValueColor(d.rating)} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title="Salary vs Win Shares"
          subtitle="Win contribution relative to cost"
        >
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 10, bottom: 20, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  dataKey="x"
                  tickFormatter={(v) => `$${v}M`}
                  label={{ value: "Salary ($M)", position: "bottom", offset: 5, style: { fill: "#64748b", fontSize: 11 } }}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  label={{ value: "Win Shares", angle: -90, position: "insideLeft", style: { fill: "#64748b", fontSize: 11 } }}
                />
                <ZAxis type="number" dataKey="z" range={[20, 200]} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="rounded-lg border border-card-border bg-card-bg px-3 py-2 shadow-xl">
                        <p className="text-xs font-semibold text-white">{d.name}</p>
                        <p className="text-xs text-muted">{d.team}</p>
                        <p className="text-xs text-accent">Salary: ${d.x.toFixed(1)}M</p>
                        <p className="text-xs text-success">WS: {d.y.toFixed(1)}</p>
                      </div>
                    );
                  }}
                />
                <Scatter data={scatterSalaryWS} fillOpacity={0.7}>
                  {scatterSalaryWS.map((d, i) => (
                    <Cell key={i} fill={getValueColor(d.rating)} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card
        title="Value by Position"
        subtitle="Average salary, VORP, and win shares per position"
      >
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={positionValue} margin={{ top: 10, right: 20, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="position" />
              <YAxis yAxisId="left" tickFormatter={(v) => `$${(v / 1_000_000).toFixed(0)}M`} />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0]?.payload;
                  return (
                    <div className="rounded-lg border border-card-border bg-card-bg px-3 py-2 shadow-xl">
                      <p className="text-xs font-semibold text-white">{d.position}</p>
                      <p className="text-xs text-muted">{d.count} players</p>
                      <p className="text-xs text-warning">Avg Salary: {formatSalary(d.avgSalary)}</p>
                      <p className="text-xs text-success">Avg VORP: {d.avgVORP.toFixed(2)}</p>
                      <p className="text-xs text-accent">Avg WS: {d.avgWS.toFixed(2)}</p>
                    </div>
                  );
                }}
              />
              <Legend />
              <Bar yAxisId="left" dataKey="avgSalary" name="Avg Salary" fill="#eab308" radius={[4, 4, 0, 0]} />
              <Bar yAxisId="right" dataKey="avgVORP" name="Avg VORP" fill="#22c55e" radius={[4, 4, 0, 0]} />
              <Bar yAxisId="right" dataKey="avgWS" name="Avg WS" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card
          title="Top 20 Best Value Players"
          subtitle="Highest VORP per $M salary — the biggest bargains"
        >
          <DataTable
            data={topValueBySalaryPerVORP}
            columns={[
              {
                key: "player_name",
                label: "Player",
                render: (row) => (
                  <div>
                    <span className="font-medium text-white">{row.player_name}</span>
                    <span className="ml-2 text-xs text-muted">{row.team}</span>
                  </div>
                ),
              },
              {
                key: "salary",
                label: "Salary",
                align: "right",
                render: (row) => <span className="text-warning">{formatSalary(row.salary as number)}</span>,
              },
              {
                key: "VORP",
                label: "VORP",
                align: "right",
                render: (row) => <span className="text-success">{formatNumber(row.VORP as number)}</span>,
              },
              {
                key: "WS",
                label: "WS",
                align: "right",
                render: (row) => <span className="text-accent">{formatNumber(row.WS as number)}</span>,
              },
              {
                key: "value_rating",
                label: "Rating",
                render: (row) => (
                  <span
                    className="inline-block rounded-full px-2 py-0.5 text-[10px] font-medium"
                    style={{
                      backgroundColor: getValueColor(row.value_rating as string) + "20",
                      color: getValueColor(row.value_rating as string),
                    }}
                  >
                    {row.value_rating as string}
                  </span>
                ),
              },
            ]}
            searchKey="player_name"
            searchPlaceholder="Search players..."
            pageSize={20}
          />
        </Card>

        <Card
          title="Most Overpaid Players"
          subtitle="Salary ≥ $10M with VORP < 1 — biggest salary sinks"
        >
          <DataTable
            data={worstValue}
            columns={[
              {
                key: "player_name",
                label: "Player",
                render: (row) => (
                  <div>
                    <span className="font-medium text-white">{row.player_name}</span>
                    <span className="ml-2 text-xs text-muted">{row.team}</span>
                  </div>
                ),
              },
              {
                key: "salary",
                label: "Salary",
                align: "right",
                render: (row) => <span className="text-danger">{formatSalary(row.salary as number)}</span>,
              },
              {
                key: "VORP",
                label: "VORP",
                align: "right",
                render: (row) => <span className="text-muted">{formatNumber(row.VORP as number)}</span>,
              },
              {
                key: "pg_points",
                label: "PPG",
                align: "right",
                render: (row) => <span className="text-white">{formatNumber(row.pg_points as number)}</span>,
              },
              {
                key: "value_rating",
                label: "Rating",
                render: (row) => (
                  <span
                    className="inline-block rounded-full px-2 py-0.5 text-[10px] font-medium"
                    style={{
                      backgroundColor: getValueColor(row.value_rating as string) + "20",
                      color: getValueColor(row.value_rating as string),
                    }}
                  >
                    {row.value_rating as string}
                  </span>
                ),
              },
            ]}
            searchKey="player_name"
            searchPlaceholder="Search players..."
            pageSize={15}
          />
        </Card>
      </div>
    </div>
  );
}

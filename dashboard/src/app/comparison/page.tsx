"use client";

import { useEffect, useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  ZAxis,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";
import { TrendingUp, TrendingDown } from "lucide-react";
import Card from "@/components/Card";
import SeasonFilter from "@/components/SeasonFilter";
import DataTable from "@/components/DataTable";
import {
  getPlayerComparison,
  formatSalary,
  formatNumber,
} from "@/lib/data";
import type { PlayerComparison } from "@/lib/types";

export default function ComparisonPage() {
  const [data, setData] = useState<PlayerComparison[]>([]);
  const [season, setSeason] = useState("2024-25");
  const [selectedPlayer, setSelectedPlayer] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPlayerComparison().then((d) => {
      setData(d);
      setLoading(false);
    });
  }, []);

  const seasons = useMemo(
    () => [...new Set(data.map((p) => p.season))].sort().reverse(),
    [data]
  );

  const seasonData = useMemo(
    () =>
      data.filter(
        (p) =>
          p.season === season &&
          p.games_played >= 30 &&
          p.prev_ppg > 0
      ),
    [data, season]
  );

  const biggestImprovers = useMemo(
    () =>
      [...seasonData]
        .filter((p) => p.ppg_change > 0 && p.prev_ppg >= 5)
        .sort((a, b) => b.ppg_change - a.ppg_change)
        .slice(0, 12),
    [seasonData]
  );

  const biggestDecliners = useMemo(
    () =>
      [...seasonData]
        .filter((p) => p.ppg_change < 0 && p.prev_ppg >= 10)
        .sort((a, b) => a.ppg_change - b.ppg_change)
        .slice(0, 12),
    [seasonData]
  );

  const salaryVsPerformance = useMemo(
    () =>
      seasonData
        .filter((p) => p.salary_change !== 0 && p.ppg_change !== null)
        .map((p) => ({
          x: (p.salary_change || 0) / 1_000_000,
          y: p.ppg_change || 0,
          z: Math.abs(p.vorp_change || 0),
          name: p.player_name,
          team: p.team,
          salary: p.salary,
          prevSalary: p.prev_salary,
        })),
    [seasonData]
  );

  const playerNames = useMemo(
    () => [...new Set(data.map((p) => p.player_name))].sort(),
    [data]
  );

  const playerHistory = useMemo(() => {
    if (!selectedPlayer) return [];
    return data
      .filter((p) => p.player_name === selectedPlayer)
      .sort((a, b) => a.season.localeCompare(b.season))
      .map((p) => ({
        season: p.season,
        ppg: p.pg_points,
        rpg: p.pg_rebounds,
        apg: p.pg_assists,
        PER: p.PER,
        WS: p.WS,
        VORP: p.VORP,
        salary: p.salary / 1_000_000,
        team: p.team,
      }));
  }, [data, selectedPlayer]);

  const improversChart = useMemo(
    () =>
      biggestImprovers.map((p) => ({
        name: p.player_name.split(" ").length > 1
          ? p.player_name.split(" ").slice(-1)[0]
          : p.player_name,
        fullName: p.player_name,
        team: p.team,
        prevPPG: p.prev_ppg,
        currentPPG: p.pg_points,
        change: p.ppg_change,
        salary: p.salary,
        salaryChange: p.salary_change,
      })),
    [biggestImprovers]
  );

  const declinersChart = useMemo(
    () =>
      biggestDecliners.map((p) => ({
        name: p.player_name.split(" ").length > 1
          ? p.player_name.split(" ").slice(-1)[0]
          : p.player_name,
        fullName: p.player_name,
        team: p.team,
        prevPPG: p.prev_ppg,
        currentPPG: p.pg_points,
        change: p.ppg_change,
        salary: p.salary,
        salaryChange: p.salary_change,
      })),
    [biggestDecliners]
  );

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
          <h1 className="text-2xl font-bold text-white">Player Comparison</h1>
          <p className="mt-1 text-sm text-muted">
            Year-over-year progression, salary changes, and performance trends
          </p>
        </div>
        <SeasonFilter seasons={seasons} selected={season} onChange={setSeason} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card
          title="Biggest Improvers"
          subtitle="Largest PPG increase from previous season"
        >
          <div className="h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={improversChart}
                margin={{ top: 10, right: 20, bottom: 0, left: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0]?.payload;
                    return (
                      <div className="rounded-lg border border-card-border bg-card-bg px-3 py-2 shadow-xl">
                        <p className="text-xs font-semibold text-white">{d.fullName}</p>
                        <p className="text-xs text-muted">{d.team}</p>
                        <p className="text-xs text-muted">Prev: {formatNumber(d.prevPPG)} PPG</p>
                        <p className="text-xs text-success">Now: {formatNumber(d.currentPPG)} PPG</p>
                        <p className="text-xs font-medium text-success">
                          +{formatNumber(d.change)} PPG improvement
                        </p>
                        <p className="text-xs text-warning">Salary: {formatSalary(d.salary)}</p>
                      </div>
                    );
                  }}
                />
                <Legend />
                <Bar dataKey="prevPPG" name="Previous PPG" fill="#64748b" radius={[0, 0, 0, 0]} stackId="a" />
                <Bar dataKey="change" name="Improvement" fill="#22c55e" radius={[4, 4, 0, 0]} stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title="Biggest Decliners"
          subtitle="Largest PPG decrease from previous season (prev PPG ≥ 10)"
        >
          <div className="h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={declinersChart}
                margin={{ top: 10, right: 20, bottom: 0, left: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0]?.payload;
                    return (
                      <div className="rounded-lg border border-card-border bg-card-bg px-3 py-2 shadow-xl">
                        <p className="text-xs font-semibold text-white">{d.fullName}</p>
                        <p className="text-xs text-muted">{d.team}</p>
                        <p className="text-xs text-muted">Prev: {formatNumber(d.prevPPG)} PPG</p>
                        <p className="text-xs text-danger">Now: {formatNumber(d.currentPPG)} PPG</p>
                        <p className="text-xs font-medium text-danger">
                          {formatNumber(d.change)} PPG decline
                        </p>
                        <p className="text-xs text-warning">Salary: {formatSalary(d.salary)}</p>
                      </div>
                    );
                  }}
                />
                <Legend />
                <Bar dataKey="currentPPG" name="Current PPG" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card
        title="Salary Change vs PPG Change"
        subtitle="Were salary increases justified by performance?"
      >
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 10, bottom: 20, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                type="number"
                dataKey="x"
                tickFormatter={(v) => `${v > 0 ? "+" : ""}$${v.toFixed(0)}M`}
                label={{ value: "Salary Change ($M)", position: "bottom", offset: 5, style: { fill: "#64748b", fontSize: 11 } }}
              />
              <YAxis
                type="number"
                dataKey="y"
                tickFormatter={(v) => `${v > 0 ? "+" : ""}${v.toFixed(1)}`}
                label={{ value: "PPG Change", angle: -90, position: "insideLeft", style: { fill: "#64748b", fontSize: 11 } }}
              />
              <ZAxis type="number" dataKey="z" range={[20, 150]} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0].payload;
                  return (
                    <div className="rounded-lg border border-card-border bg-card-bg px-3 py-2 shadow-xl">
                      <p className="text-xs font-semibold text-white">{d.name}</p>
                      <p className="text-xs text-muted">{d.team}</p>
                      <p className="text-xs text-warning">
                        Salary: {formatSalary(d.prevSalary)} → {formatSalary(d.salary)}
                      </p>
                      <p className={`text-xs ${d.x > 0 ? "text-danger" : "text-success"}`}>
                        Salary Change: {d.x > 0 ? "+" : ""}${d.x.toFixed(1)}M
                      </p>
                      <p className={`text-xs ${d.y > 0 ? "text-success" : "text-danger"}`}>
                        PPG Change: {d.y > 0 ? "+" : ""}{d.y.toFixed(1)}
                      </p>
                    </div>
                  );
                }}
              />
              <Scatter data={salaryVsPerformance} fillOpacity={0.6}>
                {salaryVsPerformance.map((d, i) => (
                  <Cell
                    key={i}
                    fill={
                      d.x > 0 && d.y > 0
                        ? "#22c55e"
                        : d.x > 0 && d.y < 0
                        ? "#ef4444"
                        : d.x < 0 && d.y > 0
                        ? "#3b82f6"
                        : "#eab308"
                    }
                  />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-3 flex flex-wrap gap-4 text-[10px]">
          <div className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-[#22c55e]" />
            <span className="text-muted">Paid more + improved</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-[#ef4444]" />
            <span className="text-muted">Paid more + declined</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-[#3b82f6]" />
            <span className="text-muted">Paid less + improved</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-[#eab308]" />
            <span className="text-muted">Paid less + declined</span>
          </div>
        </div>
      </Card>

      <Card
        title="Player Season Progression"
        subtitle="Track any player's performance and salary across seasons"
      >
        <select
          value={selectedPlayer}
          onChange={(e) => setSelectedPlayer(e.target.value)}
          className="mb-4 w-full rounded-lg border border-card-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
        >
          <option value="">Select a player to track...</option>
          {playerNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        {playerHistory.length > 0 ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {playerHistory.map((h) => (
                <div
                  key={h.season}
                  className="rounded-lg border border-card-border bg-background p-3"
                >
                  <p className="text-xs font-medium text-accent">{h.season}</p>
                  <p className="text-[10px] text-muted">{h.team}</p>
                  <div className="mt-2 space-y-1">
                    <p className="text-xs text-white">{formatNumber(h.ppg)} PPG / {formatNumber(h.rpg)} RPG / {formatNumber(h.apg)} APG</p>
                    <p className="text-xs text-success">PER: {formatNumber(h.PER)} | VORP: {formatNumber(h.VORP)}</p>
                    <p className="text-xs text-warning">${h.salary.toFixed(1)}M</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={playerHistory} margin={{ top: 10, right: 20, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="season" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" tickFormatter={(v) => `$${v}M`} />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null;
                      return (
                        <div className="rounded-lg border border-card-border bg-card-bg px-3 py-2 shadow-xl">
                          <p className="mb-1 text-xs font-semibold text-white">{label}</p>
                          {payload.map((p, i) => (
                            <p key={i} className="text-xs" style={{ color: p.color }}>
                              {p.name}: {typeof p.value === "number" ? p.value.toFixed(1) : p.value}
                              {p.dataKey === "salary" ? "M" : ""}
                            </p>
                          ))}
                        </div>
                      );
                    }}
                  />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="ppg" name="PPG" stroke="#22c55e" strokeWidth={2} dot={{ r: 4 }} />
                  <Line yAxisId="left" type="monotone" dataKey="PER" name="PER" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
                  <Line yAxisId="left" type="monotone" dataKey="VORP" name="VORP" stroke="#a855f7" strokeWidth={2} dot={{ r: 4 }} />
                  <Line yAxisId="right" type="monotone" dataKey="salary" name="Salary ($M)" stroke="#eab308" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="flex h-[200px] items-center justify-center text-sm text-muted">
            {selectedPlayer
              ? "No multi-season data available for this player"
              : "Select a player above to view their progression"}
          </div>
        )}
      </Card>

      <Card
        title="All Year-over-Year Changes"
        subtitle="Complete dataset with performance and salary changes"
      >
        <DataTable
          data={seasonData}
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
              key: "pg_points",
              label: "PPG",
              align: "right",
              render: (row) => <span className="text-white">{formatNumber(row.pg_points as number)}</span>,
            },
            {
              key: "ppg_change",
              label: "PPG Chg",
              align: "right",
              render: (row) => {
                const val = row.ppg_change as number;
                return (
                  <span className={`inline-flex items-center gap-0.5 font-medium ${val > 0 ? "text-success" : val < 0 ? "text-danger" : "text-muted"}`}>
                    {val > 0 ? <TrendingUp size={10} /> : val < 0 ? <TrendingDown size={10} /> : null}
                    {val > 0 ? "+" : ""}{formatNumber(val)}
                  </span>
                );
              },
            },
            {
              key: "VORP",
              label: "VORP",
              align: "right",
              render: (row) => <span className="text-accent">{formatNumber(row.VORP as number)}</span>,
            },
            {
              key: "vorp_change",
              label: "VORP Chg",
              align: "right",
              render: (row) => {
                const val = row.vorp_change as number;
                return (
                  <span className={`font-medium ${val > 0 ? "text-success" : val < 0 ? "text-danger" : "text-muted"}`}>
                    {val > 0 ? "+" : ""}{formatNumber(val)}
                  </span>
                );
              },
            },
            {
              key: "salary",
              label: "Salary",
              align: "right",
              render: (row) => <span className="text-warning">{formatSalary(row.salary as number)}</span>,
            },
            {
              key: "salary_change",
              label: "$ Chg",
              align: "right",
              render: (row) => {
                const val = row.salary_change as number;
                return (
                  <span className={`font-medium ${val > 0 ? "text-danger" : "text-success"}`}>
                    {val > 0 ? "+" : ""}{formatSalary(val)}
                  </span>
                );
              },
            },
          ]}
          searchKey="player_name"
          searchPlaceholder="Search players..."
          pageSize={15}
        />
      </Card>
    </div>
  );
}

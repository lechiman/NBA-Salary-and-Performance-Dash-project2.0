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
import Card from "@/components/Card";
import SeasonFilter from "@/components/SeasonFilter";
import DataTable from "@/components/DataTable";
import { getTeamSalary, formatSalary, formatNumber, TEAM_COLORS } from "@/lib/data";
import type { TeamSalary } from "@/lib/types";

export default function TeamsPage() {
  const [teams, setTeams] = useState<TeamSalary[]>([]);
  const [season, setSeason] = useState("2024-25");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTeamSalary().then((d) => {
      setTeams(d);
      setLoading(false);
    });
  }, []);

  const seasons = useMemo(
    () => [...new Set(teams.map((t) => t.season))].sort().reverse(),
    [teams]
  );

  const getPayroll = (t: TeamSalary) => t.official_team_payroll || t.player_salaries_sum || 0;

  const seasonTeams = useMemo(
    () =>
      teams
        .filter(
          (t) =>
            t.season === season &&
            t.team !== "2TM" &&
            t.team !== "3TM" &&
            getPayroll(t) > 0
        )
        .sort((a, b) => getPayroll(b) - getPayroll(a)),
    [teams, season]
  );

  const payrollChart = useMemo(
    () =>
      [...seasonTeams]
        .sort((a, b) => getPayroll(b) - getPayroll(a))
        .map((t) => ({
          team: t.team,
          payroll: getPayroll(t),
          totalWS: t.total_WS,
          totalVORP: t.total_VORP,
        })),
    [seasonTeams]
  );

  const efficiencyScatter = useMemo(
    () =>
      seasonTeams
        .filter((t) => t.total_WS > 0)
        .map((t) => ({
          x: getPayroll(t) / 1_000_000,
          y: t.total_WS,
          name: t.team,
          vorp: t.total_VORP,
          avgPER: t.avg_PER,
          rosterSize: t.roster_count,
        })),
    [seasonTeams]
  );

  const performanceComparison = useMemo(
    () =>
      [...seasonTeams]
        .sort((a, b) => b.total_WS - a.total_WS)
        .slice(0, 15)
        .map((t) => ({
          team: t.team,
          avgPPG: t.avg_ppg,
          avgRPG: t.avg_rpg,
          avgAPG: t.avg_apg,
          avgPER: t.avg_PER,
        })),
    [seasonTeams]
  );

  const payrollTrends = useMemo(() => {
    const teamMap: Record<string, Record<string, number>> = {};
    teams
      .filter((t) => t.team !== "2TM" && t.team !== "3TM" && getPayroll(t) > 0)
      .forEach((t) => {
        if (!teamMap[t.season]) teamMap[t.season] = {};
        teamMap[t.season][t.team] = getPayroll(t) / 1_000_000;
      });

    const allSeasons = Object.keys(teamMap).sort();
    const topTeamsBySeason = seasonTeams.slice(0, 6).map((t) => t.team);

    return allSeasons.map((s) => ({
      season: s,
      ...topTeamsBySeason.reduce(
        (acc, team) => ({ ...acc, [team]: teamMap[s]?.[team] || 0 }),
        {}
      ),
    }));
  }, [teams, seasonTeams]);

  const trendTeams = useMemo(
    () => seasonTeams.slice(0, 6).map((t) => t.team),
    [seasonTeams]
  );

  const TREND_COLORS = ["#3b82f6", "#22c55e", "#eab308", "#ef4444", "#a855f7", "#f97316"];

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
          <h1 className="text-2xl font-bold text-white">Team Analysis</h1>
          <p className="mt-1 text-sm text-muted">
            Team payrolls, roster efficiency, and performance aggregates
          </p>
        </div>
        <SeasonFilter seasons={seasons} selected={season} onChange={setSeason} />
      </div>

      <Card title="Team Payrolls" subtitle="Official team payroll by franchise">
        <div className="h-[500px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={payrollChart}
              margin={{ top: 10, right: 20, bottom: 0, left: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="team" tick={{ fontSize: 10 }} interval={0} angle={-45} textAnchor="end" height={60} />
              <YAxis tickFormatter={(v) => `$${(v / 1_000_000).toFixed(0)}M`} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0]?.payload;
                  return (
                    <div className="rounded-lg border border-card-border bg-card-bg px-3 py-2 shadow-xl">
                      <p className="text-xs font-semibold text-white">{d.team}</p>
                      <p className="text-xs text-warning">Payroll: {formatSalary(d.payroll)}</p>
                      <p className="text-xs text-success">Total WS: {formatNumber(d.totalWS)}</p>
                      <p className="text-xs text-accent">Total VORP: {formatNumber(d.totalVORP)}</p>
                    </div>
                  );
                }}
              />
              <Bar dataKey="payroll" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                {payrollChart.map((d, i) => (
                  <Cell key={i} fill={TEAM_COLORS[d.team] || "#3b82f6"} fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card
          title="Payroll vs Total Win Shares"
          subtitle="Does spending more lead to more wins?"
        >
          <div className="h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 10, bottom: 20, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  dataKey="x"
                  tickFormatter={(v) => `$${v}M`}
                  label={{ value: "Payroll ($M)", position: "bottom", offset: 5, style: { fill: "#64748b", fontSize: 11 } }}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  label={{ value: "Total Win Shares", angle: -90, position: "insideLeft", style: { fill: "#64748b", fontSize: 11 } }}
                />
                <ZAxis type="number" range={[60, 60]} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="rounded-lg border border-card-border bg-card-bg px-3 py-2 shadow-xl">
                        <p className="text-xs font-semibold text-white">{d.name}</p>
                        <p className="text-xs text-warning">Payroll: ${d.x.toFixed(1)}M</p>
                        <p className="text-xs text-success">Win Shares: {d.y.toFixed(1)}</p>
                        <p className="text-xs text-accent">VORP: {d.vorp.toFixed(1)}</p>
                        <p className="text-xs text-muted">Roster: {d.rosterSize} players</p>
                      </div>
                    );
                  }}
                />
                <Scatter data={efficiencyScatter} fillOpacity={0.8}>
                  {efficiencyScatter.map((d, i) => (
                    <Cell key={i} fill={TEAM_COLORS[d.name] || "#3b82f6"} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title="Team Performance Metrics"
          subtitle="Average per-game stats for top 15 teams by win shares"
        >
          <div className="h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceComparison} margin={{ top: 10, right: 20, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="team" tick={{ fontSize: 10 }} />
                <YAxis />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0]?.payload;
                    return (
                      <div className="rounded-lg border border-card-border bg-card-bg px-3 py-2 shadow-xl">
                        <p className="text-xs font-semibold text-white">{d.team}</p>
                        <p className="text-xs text-success">Avg PPG: {formatNumber(d.avgPPG)}</p>
                        <p className="text-xs text-accent">Avg RPG: {formatNumber(d.avgRPG)}</p>
                        <p className="text-xs text-warning">Avg APG: {formatNumber(d.avgAPG)}</p>
                        <p className="text-xs text-muted">Avg PER: {formatNumber(d.avgPER)}</p>
                      </div>
                    );
                  }}
                />
                <Legend />
                <Bar dataKey="avgPPG" name="Avg PPG" fill="#22c55e" radius={[2, 2, 0, 0]} />
                <Bar dataKey="avgRPG" name="Avg RPG" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                <Bar dataKey="avgAPG" name="Avg APG" fill="#eab308" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {trendTeams.length > 0 && seasons.length > 1 && (
        <Card
          title="Payroll Trends (Top 6 Teams)"
          subtitle="How the biggest spenders' payrolls evolved across seasons"
        >
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={payrollTrends} margin={{ top: 10, right: 20, bottom: 0, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="season" />
                <YAxis tickFormatter={(v) => `$${v}M`} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    return (
                      <div className="rounded-lg border border-card-border bg-card-bg px-3 py-2 shadow-xl">
                        <p className="mb-1 text-xs font-semibold text-white">{label}</p>
                        {payload.map((p, i) => (
                          <p key={i} className="text-xs" style={{ color: p.color }}>
                            {p.name}: ${Number(p.value).toFixed(1)}M
                          </p>
                        ))}
                      </div>
                    );
                  }}
                />
                <Legend />
                {trendTeams.map((team, i) => (
                  <Line
                    key={team}
                    type="monotone"
                    dataKey={team}
                    stroke={TREND_COLORS[i % TREND_COLORS.length]}
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      <Card
        title="Full Team Roster Analytics"
        subtitle="Complete team-level metrics and payroll efficiency"
      >
        <DataTable
          data={seasonTeams}
          columns={[
            {
              key: "team",
              label: "Team",
              render: (row) => (
                <span className="font-semibold text-white">{row.team}</span>
              ),
            },
            {
              key: "roster_count",
              label: "Roster",
              align: "right",
              render: (row) => <span className="text-muted">{row.roster_count}</span>,
            },
            {
              key: "player_salaries_sum",
              label: "Payroll",
              align: "right",
              render: (row) => (
                <span className="text-warning">
                  {formatSalary(getPayroll(row))}
                </span>
              ),
            },
            {
              key: "avg_salary",
              label: "Avg Salary",
              align: "right",
              render: (row) => (
                <span className="text-white">
                  {formatSalary(row.avg_salary as number)}
                </span>
              ),
            },
            {
              key: "total_WS",
              label: "Total WS",
              align: "right",
              render: (row) => (
                <span className="text-success">{formatNumber(row.total_WS as number)}</span>
              ),
            },
            {
              key: "total_VORP",
              label: "Total VORP",
              align: "right",
              render: (row) => (
                <span className="text-accent">{formatNumber(row.total_VORP as number)}</span>
              ),
            },
            {
              key: "payroll_per_win_share",
              label: "$/WS",
              align: "right",
              render: (row) => (
                <span className="text-muted">
                  {formatSalary(row.payroll_per_win_share as number)}
                </span>
              ),
            },
            {
              key: "avg_PER",
              label: "Avg PER",
              align: "right",
              render: (row) => (
                <span className="text-white">{formatNumber(row.avg_PER as number)}</span>
              ),
            },
          ]}
          searchKey="team"
          searchPlaceholder="Search teams..."
          pageSize={30}
        />
      </Card>
    </div>
  );
}

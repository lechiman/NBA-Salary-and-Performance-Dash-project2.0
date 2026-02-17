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
  PieChart,
  Pie,
} from "recharts";
import {
  DollarSign,
  Users,
  TrendingUp,
  Award,
  Target,
  Zap,
} from "lucide-react";
import Card from "@/components/Card";
import KpiCard from "@/components/KpiCard";
import ChartTooltip from "@/components/ChartTooltip";
import SeasonFilter from "@/components/SeasonFilter";
import DataTable from "@/components/DataTable";
import {
  getPlayerPerformance,
  getPlayerValue,
  getTeamSalary,
  formatSalary,
  formatNumber,
  getValueColor,
} from "@/lib/data";
import type { PlayerPerformance, PlayerValue, TeamSalary } from "@/lib/types";

export default function OverviewPage() {
  const [players, setPlayers] = useState<PlayerPerformance[]>([]);
  const [values, setValues] = useState<PlayerValue[]>([]);
  const [teams, setTeams] = useState<TeamSalary[]>([]);
  const [season, setSeason] = useState("2024-25");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getPlayerPerformance(), getPlayerValue(), getTeamSalary()])
      .then(([p, v, t]) => {
        setPlayers(p);
        setValues(v);
        setTeams(t);
        setLoading(false);
      });
  }, []);

  const seasons = useMemo(
    () => [...new Set(players.map((p) => p.season))].sort().reverse(),
    [players]
  );

  const seasonPlayers = useMemo(
    () => players.filter((p) => p.season === season && p.games_played >= 40),
    [players, season]
  );

  const seasonValues = useMemo(
    () => values.filter((v) => v.season === season && v.games_played >= 40),
    [values, season]
  );

  const seasonTeams = useMemo(
    () => teams.filter((t) => t.season === season && t.team !== "2TM" && t.team !== "3TM"),
    [teams, season]
  );

  const totalPayroll = useMemo(
    () => seasonTeams.reduce((sum, t) => sum + (t.official_team_payroll || t.player_salaries_sum || 0), 0),
    [seasonTeams]
  );

  const avgSalary = useMemo(() => {
    const salaries = seasonPlayers.filter((p) => p.salary > 0).map((p) => p.salary);
    return salaries.length ? salaries.reduce((a, b) => a + b, 0) / salaries.length : 0;
  }, [seasonPlayers]);

  const eliteCount = useMemo(
    () => seasonValues.filter((v) => v.value_rating === "Elite Performance").length,
    [seasonValues]
  );

  const mvpCandidates = useMemo(
    () =>
      seasonPlayers
        .filter((p) => p.VORP >= 3 && p.PER >= 20)
        .sort((a, b) => b.VORP - a.VORP)
        .slice(0, 10),
    [seasonPlayers]
  );

  const topValuePlayers = useMemo(
    () =>
      seasonValues
        .filter((v) => v.VORP > 0 && v.salary > 0 && v.WS > 0)
        .sort((a, b) => {
          const aVal = a.VORP / (a.salary / 1_000_000);
          const bVal = b.VORP / (b.salary / 1_000_000);
          return bVal - aVal;
        })
        .slice(0, 10),
    [seasonValues]
  );

  const salaryDistribution = useMemo(() => {
    const tiers: Record<string, number> = {};
    seasonPlayers.forEach((p) => {
      if (p.salary_tier) {
        tiers[p.salary_tier] = (tiers[p.salary_tier] || 0) + 1;
      }
    });
    return Object.entries(tiers).map(([name, value]) => ({ name, value }));
  }, [seasonPlayers]);

  const topTeamEfficiency = useMemo(
    () =>
      [...seasonTeams]
        .filter((t) => t.payroll_per_win_share > 0 && t.total_WS > 0)
        .sort((a, b) => a.payroll_per_win_share - b.payroll_per_win_share)
        .slice(0, 10),
    [seasonTeams]
  );

  const scatterData = useMemo(
    () =>
      seasonPlayers
        .filter((p) => p.salary > 0 && p.PER > 0 && p.pg_points >= 10)
        .map((p) => ({
          x: p.salary / 1_000_000,
          y: p.PER,
          z: p.pg_points,
          name: p.player_name,
          team: p.team,
        })),
    [seasonPlayers]
  );

  const PIE_COLORS = ["#a855f7", "#3b82f6", "#22c55e", "#eab308", "#f97316", "#ef4444"];

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          <p className="text-sm text-muted">Loading NBA analytics data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-muted">
            NBA player salary and performance analytics at a glance
          </p>
        </div>
        <SeasonFilter
          seasons={seasons}
          selected={season}
          onChange={setSeason}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Total Players"
          value={seasonPlayers.length.toString()}
          subtitle={`${season} season, 40+ games`}
          icon={<Users size={20} />}
        />
        <KpiCard
          title="Avg Salary"
          value={formatSalary(avgSalary)}
          subtitle="Per qualified player"
          icon={<DollarSign size={20} />}
        />
        <KpiCard
          title="League Payroll"
          value={`$${(totalPayroll / 1_000_000_000).toFixed(2)}B`}
          subtitle={`${seasonTeams.length} teams`}
          icon={<TrendingUp size={20} />}
        />
        <KpiCard
          title="Elite Performers"
          value={eliteCount.toString()}
          subtitle="Elite value rating"
          icon={<Award size={20} />}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card
          title="Salary vs Player Efficiency (PER)"
          subtitle="Players scoring 10+ PPG — bubble size = PPG"
        >
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 10, bottom: 20, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  dataKey="x"
                  name="Salary"
                  tickFormatter={(v) => `$${v}M`}
                  label={{ value: "Salary ($M)", position: "bottom", offset: 5, style: { fill: "#64748b", fontSize: 11 } }}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  name="PER"
                  label={{ value: "PER", angle: -90, position: "insideLeft", style: { fill: "#64748b", fontSize: 11 } }}
                />
                <ZAxis type="number" dataKey="z" range={[30, 300]} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="rounded-lg border border-card-border bg-card-bg px-3 py-2 shadow-xl">
                        <p className="text-xs font-semibold text-white">{d.name}</p>
                        <p className="text-xs text-muted">{d.team}</p>
                        <p className="text-xs text-accent">Salary: ${d.x.toFixed(1)}M</p>
                        <p className="text-xs text-accent">PER: {d.y.toFixed(1)}</p>
                        <p className="text-xs text-accent">PPG: {d.z.toFixed(1)}</p>
                      </div>
                    );
                  }}
                />
                <Scatter data={scatterData} fill="#3b82f6" fillOpacity={0.6}>
                  {scatterData.map((_, i) => (
                    <Cell key={i} fill={scatterData[i].y >= 20 ? "#22c55e" : "#3b82f6"} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title="Most Efficient Team Payrolls"
          subtitle="Lowest payroll cost per win share"
        >
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topTeamEfficiency}
                layout="vertical"
                margin={{ top: 0, right: 20, bottom: 0, left: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis
                  type="number"
                  tickFormatter={(v) => `$${(v / 1_000_000).toFixed(1)}M`}
                />
                <YAxis type="category" dataKey="team" width={40} />
                <Tooltip
                  content={
                    <ChartTooltip
                      formatter={(v, name) =>
                        name === "Payroll/WS"
                          ? formatSalary(v)
                          : v.toLocaleString()
                      }
                    />
                  }
                />
                <Bar
                  dataKey="payroll_per_win_share"
                  name="Payroll/WS"
                  fill="#3b82f6"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card title="MVP Candidates" subtitle="Top VORP with PER 20+">
          <DataTable
            data={mvpCandidates}
            columns={[
              {
                key: "player_name",
                label: "Player",
                render: (row) => (
                  <div>
                    <span className="font-medium text-white">
                      {row.player_name}
                    </span>
                    <span className="ml-2 text-xs text-muted">{row.team}</span>
                  </div>
                ),
              },
              {
                key: "pg_points",
                label: "PPG",
                align: "right",
                render: (row) => (
                  <span className="text-white">
                    {formatNumber(row.pg_points as number)}
                  </span>
                ),
              },
              {
                key: "PER",
                label: "PER",
                align: "right",
                render: (row) => (
                  <span className="text-accent">
                    {formatNumber(row.PER as number)}
                  </span>
                ),
              },
              {
                key: "VORP",
                label: "VORP",
                align: "right",
                render: (row) => (
                  <span className="font-semibold text-success">
                    {formatNumber(row.VORP as number)}
                  </span>
                ),
              },
            ]}
            pageSize={10}
          />
        </Card>

        <Card title="Best Value Players" subtitle="Highest VORP per $M salary">
          <DataTable
            data={topValuePlayers}
            columns={[
              {
                key: "player_name",
                label: "Player",
                render: (row) => (
                  <div>
                    <span className="font-medium text-white">
                      {row.player_name}
                    </span>
                    <span className="ml-2 text-xs text-muted">{row.team}</span>
                  </div>
                ),
              },
              {
                key: "salary",
                label: "Salary",
                align: "right",
                render: (row) => (
                  <span className="text-warning">
                    {formatSalary(row.salary as number)}
                  </span>
                ),
              },
              {
                key: "VORP",
                label: "VORP",
                align: "right",
                render: (row) => (
                  <span className="text-success">
                    {formatNumber(row.VORP as number)}
                  </span>
                ),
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
            pageSize={10}
          />
        </Card>

        <Card title="Salary Tier Distribution" subtitle="Player count by tier">
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={salaryDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                  nameKey="name"
                  label={({ name, percent }) =>
                    `${name}: ${((percent ?? 0) * 100).toFixed(0)}%`
                  }
                >
                  {salaryDistribution.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  content={
                    <ChartTooltip
                      formatter={(v) => `${v} players`}
                    />
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState, useMemo } from "react";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ScatterChart,
  Scatter,
  ZAxis,
  Cell,
} from "recharts";
import Card from "@/components/Card";
import SeasonFilter from "@/components/SeasonFilter";
import DataTable from "@/components/DataTable";
import ChartTooltip from "@/components/ChartTooltip";
import {
  getPlayerPerformance,
  formatSalary,
  formatNumber,
} from "@/lib/data";
import type { PlayerPerformance } from "@/lib/types";

export default function PlayersPage() {
  const [players, setPlayers] = useState<PlayerPerformance[]>([]);
  const [season, setSeason] = useState("2024-25");
  const [selectedPlayer, setSelectedPlayer] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPlayerPerformance().then((d) => {
      setPlayers(d);
      setLoading(false);
    });
  }, []);

  const seasons = useMemo(
    () => [...new Set(players.map((p) => p.season))].sort().reverse(),
    [players]
  );

  const qualified = useMemo(
    () =>
      players
        .filter((p) => p.season === season && p.games_played >= 40)
        .sort((a, b) => b.VORP - a.VORP),
    [players, season]
  );

  const elitePlayers = useMemo(() => {
    const seen = new Set<string>();
    return qualified
      .filter((p) => p.PER >= 20 && p.VORP >= 2)
      .filter((p) => {
        if (seen.has(p.player_name)) return false;
        seen.add(p.player_name);
        return true;
      });
  }, [qualified]);

  const twoWayPlayers = useMemo(
    () =>
      qualified
        .filter((p) => p.OBPM > 2 && p.DBPM > 0 && p.games_played >= 50)
        .sort((a, b) => b.BPM - a.BPM)
        .slice(0, 15),
    [qualified]
  );

  const twoWayChartData = useMemo(
    () =>
      twoWayPlayers.map((p) => ({
        name: p.player_name.split(" ").pop(),
        fullName: p.player_name,
        team: p.team,
        OBPM: p.OBPM,
        DBPM: p.DBPM,
        BPM: p.BPM,
        salary: p.salary / 1_000_000,
      })),
    [twoWayPlayers]
  );

  const efficiencyScatter = useMemo(
    () =>
      qualified
        .filter((p) => p.usage_pct > 15 && p.TS_pct > 0)
        .map((p) => ({
          x: p.usage_pct,
          y: p.TS_pct * 100,
          z: p.pg_points,
          name: p.player_name,
          team: p.team,
        })),
    [qualified]
  );

  const selectedData = useMemo(() => {
    if (!selectedPlayer) return null;
    return qualified.find((p) => p.player_name === selectedPlayer) || null;
  }, [qualified, selectedPlayer]);

  const radarData = useMemo(() => {
    if (!selectedData) return [];
    const maxPER = Math.max(...qualified.map((p) => p.PER));
    const maxVORP = Math.max(...qualified.map((p) => p.VORP));
    const maxWS = Math.max(...qualified.map((p) => p.WS));
    const maxPPG = Math.max(...qualified.map((p) => p.pg_points));
    const maxAST = Math.max(...qualified.map((p) => p.pg_assists));
    const maxREB = Math.max(...qualified.map((p) => p.pg_rebounds));

    return [
      { stat: "PER", value: (selectedData.PER / maxPER) * 100 },
      { stat: "VORP", value: (selectedData.VORP / maxVORP) * 100 },
      { stat: "WS", value: (selectedData.WS / maxWS) * 100 },
      { stat: "PPG", value: (selectedData.pg_points / maxPPG) * 100 },
      { stat: "APG", value: (selectedData.pg_assists / maxAST) * 100 },
      { stat: "RPG", value: (selectedData.pg_rebounds / maxREB) * 100 },
    ];
  }, [selectedData, qualified]);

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
          <h1 className="text-2xl font-bold text-white">Elite Performers</h1>
          <p className="mt-1 text-sm text-muted">
            All-NBA caliber players, two-way stars, and efficiency leaders
          </p>
        </div>
        <SeasonFilter seasons={seasons} selected={season} onChange={setSeason} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card
          title="Usage Rate vs True Shooting %"
          subtitle="High usage + high efficiency = elite scorer"
        >
          <div className="h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 10, bottom: 20, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  dataKey="x"
                  name="Usage %"
                  tickFormatter={(v) => `${v}%`}
                  domain={["auto", "auto"]}
                  label={{
                    value: "Usage Rate %",
                    position: "bottom",
                    offset: 5,
                    style: { fill: "#64748b", fontSize: 11 },
                  }}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  name="TS%"
                  tickFormatter={(v) => `${v}%`}
                  label={{
                    value: "True Shooting %",
                    angle: -90,
                    position: "insideLeft",
                    style: { fill: "#64748b", fontSize: 11 },
                  }}
                />
                <ZAxis type="number" dataKey="z" range={[20, 250]} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="rounded-lg border border-card-border bg-card-bg px-3 py-2 shadow-xl">
                        <p className="text-xs font-semibold text-white">{d.name}</p>
                        <p className="text-xs text-muted">{d.team}</p>
                        <p className="text-xs text-accent">Usage: {d.x.toFixed(1)}%</p>
                        <p className="text-xs text-accent">TS%: {d.y.toFixed(1)}%</p>
                        <p className="text-xs text-accent">PPG: {d.z.toFixed(1)}</p>
                      </div>
                    );
                  }}
                />
                <Scatter data={efficiencyScatter} fillOpacity={0.6}>
                  {efficiencyScatter.map((d, i) => (
                    <Cell
                      key={i}
                      fill={
                        d.x >= 25 && d.y >= 58
                          ? "#22c55e"
                          : d.x >= 25
                          ? "#eab308"
                          : "#3b82f6"
                      }
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title="Player Profile Radar"
          subtitle="Select a player to view their percentile profile"
        >
          <select
            value={selectedPlayer}
            onChange={(e) => setSelectedPlayer(e.target.value)}
            className="mb-4 w-full rounded-lg border border-card-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
          >
            <option value="">Select a player...</option>
            {elitePlayers.map((p, i) => (
              <option key={`${p.player_name}-${p.team}-${i}`} value={p.player_name}>
                {p.player_name} ({p.team}) — {formatNumber(p.pg_points)} PPG
              </option>
            ))}
          </select>
          {selectedData ? (
            <div className="h-[290px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="75%">
                  <PolarGrid stroke="#1e293b" />
                  <PolarAngleAxis
                    dataKey="stat"
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={{ fill: "#475569", fontSize: 9 }}
                  />
                  <Radar
                    name={selectedData.player_name}
                    dataKey="value"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.25}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-[290px] items-center justify-center text-sm text-muted">
              Select a player above to view their radar profile
            </div>
          )}
        </Card>
      </div>

      <Card
        title="Best Two-Way Players"
        subtitle="Offensive BPM vs Defensive BPM — players with OBPM > 2 and DBPM > 0"
      >
        <div className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={twoWayChartData}
              margin={{ top: 10, right: 20, bottom: 0, left: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0]?.payload;
                  return (
                    <div className="rounded-lg border border-card-border bg-card-bg px-3 py-2 shadow-xl">
                      <p className="text-xs font-semibold text-white">{d.fullName}</p>
                      <p className="text-xs text-muted">{d.team} — ${d.salary.toFixed(1)}M</p>
                      <p className="text-xs text-success">OBPM: +{d.OBPM.toFixed(1)}</p>
                      <p className="text-xs text-accent">DBPM: +{d.DBPM.toFixed(1)}</p>
                      <p className="text-xs text-warning">Total BPM: +{d.BPM.toFixed(1)}</p>
                    </div>
                  );
                }}
              />
              <Bar dataKey="OBPM" name="Offensive BPM" fill="#22c55e" radius={[4, 4, 0, 0]} stackId="a" />
              <Bar dataKey="DBPM" name="Defensive BPM" fill="#3b82f6" radius={[4, 4, 0, 0]} stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card
        title="All Elite Performers"
        subtitle={`PER ≥ 20 and VORP ≥ 2 — ${elitePlayers.length} players`}
      >
        <DataTable
          data={elitePlayers}
          columns={[
            {
              key: "player_name",
              label: "Player",
              render: (row) => (
                <div>
                  <span className="font-medium text-white">{row.player_name}</span>
                  <span className="ml-2 text-xs text-muted">{row.team}</span>
                  {row.awards && (
                    <span className="ml-1 text-[10px] text-warning">★ {row.awards}</span>
                  )}
                </div>
              ),
            },
            { key: "position", label: "Pos", render: (row) => <span className="text-muted">{row.position}</span> },
            {
              key: "pg_points",
              label: "PPG",
              align: "right",
              render: (row) => <span className="text-white">{formatNumber(row.pg_points as number)}</span>,
            },
            {
              key: "pg_rebounds",
              label: "RPG",
              align: "right",
              render: (row) => <span className="text-white">{formatNumber(row.pg_rebounds as number)}</span>,
            },
            {
              key: "pg_assists",
              label: "APG",
              align: "right",
              render: (row) => <span className="text-white">{formatNumber(row.pg_assists as number)}</span>,
            },
            {
              key: "PER",
              label: "PER",
              align: "right",
              render: (row) => <span className="text-accent">{formatNumber(row.PER as number)}</span>,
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
              render: (row) => <span className="text-white">{formatNumber(row.WS as number)}</span>,
            },
            {
              key: "salary",
              label: "Salary",
              align: "right",
              render: (row) => (
                <span className="text-warning">{formatSalary(row.salary as number)}</span>
              ),
            },
            {
              key: "scoring_tier",
              label: "Tier",
              render: (row) => (
                <span className="inline-block rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-medium text-accent">
                  {row.scoring_tier}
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
  );
}

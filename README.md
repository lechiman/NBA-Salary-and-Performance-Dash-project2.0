# NBA Salary & Performance Dashboard

A Next.js analytics dashboard for exploring NBA player performance and salary data from a business and analytical perspective. Covers the 2022-23 through 2024-25 seasons.

---

## Repository Structure

```
NBA_Salary_Dash2.0/
├── dashboard/                          # Next.js application
│   ├── public/
│   │   └── data/                       # CSV data files (copied from root)
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx                # Overview page
│   │   │   ├── players/                # Elite Performers page
│   │   │   ├── value/                  # Value Analysis page
│   │   │   ├── teams/                  # Team Analysis page
│   │   │   └── comparison/             # Player Comparison page
│   │   ├── components/                 # Reusable UI components
│   │   └── lib/                        # Data fetching and TypeScript types
│   └── package.json
├── player_performance_salary_combined.csv
├── player_value_analysis.csv
├── player_season_comparison.csv
├── team_salary_performance.csv
└── sample_analysis_queries.sql         # Reference SQL queries used to design the dashboard
```

---

## Data Files

| File | Description |
|---|---|
| `player_performance_salary_combined.csv` | Full per-player dataset with per-game stats, advanced metrics (PER, VORP, BPM, WS), salary, and tier classifications |
| `player_value_analysis.csv` | Value-focused view with salary efficiency metrics and value ratings |
| `player_season_comparison.csv` | Year-over-year comparisons with previous-season stats and salary changes |
| `team_salary_performance.csv` | Team-level aggregates including payroll, roster stats, and payroll efficiency ratios |
| `sample_analysis_queries.sql` | Sample SQL queries covering value players, elite performers, two-way players, team analysis, positional breakdowns, and YoY comparisons |

---

## Dashboard Pages

- **Overview** — League-wide KPIs, salary vs. PER scatter plot, team payroll efficiency, MVP candidates, best value players, and salary tier distribution
- **Elite Performers** — Usage rate vs. true shooting analysis, two-way player breakdowns, player radar profiles, and a searchable elite player table
- **Value Analysis** — Salary vs. VORP and Win Shares scatter plots, position-level value comparisons, top bargain contracts, and the most overpaid players by advanced metrics
- **Team Analysis** — Full team payrolls, payroll vs. win shares efficiency, per-game performance aggregates, multi-season payroll trends, and a sortable team roster table
- **Player Comparison** — Year-over-year PPG improvers and decliners, salary change vs. performance change quadrant analysis, and a per-player season progression tracker

---

## Tech Stack

- **Framework** — Next.js 16 (App Router, TypeScript)
- **Styling** — Tailwind CSS v4
- **Charts** — Recharts
- **CSV Parsing** — PapaParse
- **Icons** — Lucide React

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Install and Run

```bash
cd dashboard
npm install
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

### Build for Production

```bash
cd dashboard
npm run build
npm run start
```

---

## Key Metrics Explained

| Metric | Description |
|---|---|
| **PER** | Player Efficiency Rating — overall per-minute production |
| **VORP** | Value Over Replacement Player — contribution above a replacement-level player |
| **WS** | Win Shares — estimated number of wins contributed |
| **BPM** | Box Plus/Minus — per-100-possession estimate of player impact |
| **OBPM / DBPM** | Offensive and Defensive Box Plus/Minus |
| **TS%** | True Shooting Percentage — shooting efficiency accounting for 2s, 3s, and free throws |
| **Usage %** | Percentage of team plays used by a player while on the floor |
| **Payroll/WS** | Team payroll cost per win share — lower is more efficient |

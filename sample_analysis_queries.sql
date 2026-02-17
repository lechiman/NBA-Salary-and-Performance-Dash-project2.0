-- NBA Player Performance & Salary Analysis - Updated Sample Queries
-- Updated to use the comprehensive merged stats table
-- Database: nba_stats

USE nba_stats;

-- ============================================================================
-- 1. BEST VALUE PLAYERS - Advanced Metrics Focus
-- ============================================================================

-- Top 25 players by VORP per salary dollar (minimum 40 games)
SELECT 
    pms.player_name, 
    pms.team, 
    pms.season,
    ps.salary,
    ps.salary_formatted,
    pms.games_played,
    pms.pg_points,
    pms.adv_value_over_replacement as VORP,
    pms.adv_win_shares as WS,
    pms.adv_player_efficiency_rating as PER,
    CASE 
        WHEN pms.adv_value_over_replacement > 0 AND ps.salary > 0 THEN 
            ROUND(ps.salary / pms.adv_value_over_replacement, 0)
        ELSE NULL 
    END AS salary_per_vorp
FROM player_merged_stats pms
LEFT JOIN player_salaries ps ON pms.player_name = ps.player_name 
    AND pms.season = ps.season
WHERE pms.games_played >= 40 
    AND ps.salary IS NOT NULL 
    AND pms.adv_value_over_replacement > 0
ORDER BY salary_per_vorp ASC
LIMIT 25;

-- Best win shares per million dollars
SELECT 
    pms.player_name,
    pms.team,
    pms.season,
    ps.salary,
    pms.adv_win_shares as WS,
    pms.adv_offensive_win_shares as OWS,
    pms.adv_defensive_win_shares as DWS,
    ROUND((pms.adv_win_shares / (ps.salary / 1000000)), 3) as WS_per_million
FROM player_merged_stats pms
LEFT JOIN player_salaries ps ON pms.player_name = ps.player_name 
    AND pms.season = ps.season
WHERE pms.games_played >= 40 
    AND ps.salary > 0
    AND pms.adv_win_shares > 0
ORDER BY WS_per_million DESC
LIMIT 25;

-- ============================================================================
-- 2. ELITE PERFORMERS - Comprehensive Stats
-- ============================================================================

-- All-NBA level players with complete advanced metrics
SELECT 
    pms.player_name,
    pms.team,
    pms.season,
    pms.awards,
    ps.salary,
    ps.salary_rank,
    pms.games_played,
    
    -- Scoring
    pms.pg_points,
    pms.pg_field_goal_pct,
    pms.pg_three_point_pct,
    pms.pg_effective_fg_pct,
    
    -- All-around stats
    pms.pg_rebounds,
    pms.pg_assists,
    pms.pg_steals,
    pms.pg_blocks,
    
    -- Advanced metrics
    pms.adv_player_efficiency_rating as PER,
    pms.adv_true_shooting_pct as TS_pct,
    pms.adv_usage_pct as USG_pct,
    pms.adv_win_shares as WS,
    pms.adv_win_shares_per_48 as WS_per_48,
    pms.adv_box_plus_minus as BPM,
    pms.adv_value_over_replacement as VORP
    
FROM player_merged_stats pms
LEFT JOIN player_salaries ps ON pms.player_name = ps.player_name 
    AND pms.season = ps.season
WHERE pms.pg_points >= 20 
    AND pms.games_played >= 50
    AND pms.adv_value_over_replacement >= 3.0
ORDER BY pms.season DESC, pms.adv_value_over_replacement DESC;

-- MVP candidates analysis (top VORP, BPM, WS)
SELECT 
    pms.player_name,
    pms.team,
    pms.season,
    pms.awards,
    ps.salary_formatted,
    pms.games_played,
    pms.pg_points,
    pms.pg_rebounds,
    pms.pg_assists,
    pms.adv_player_efficiency_rating as PER,
    pms.adv_value_over_replacement as VORP,
    pms.adv_box_plus_minus as BPM,
    pms.adv_win_shares as WS,
    CASE WHEN pms.awards LIKE '%MVP%' THEN 'Yes' ELSE 'No' END as MVP_candidate
FROM player_merged_stats pms
LEFT JOIN player_salaries ps ON pms.player_name = ps.player_name 
    AND pms.season = ps.season
WHERE pms.games_played >= 50
    AND (pms.adv_value_over_replacement >= 5.0 
         OR pms.adv_box_plus_minus >= 7.0 
         OR pms.adv_win_shares >= 12.0)
ORDER BY pms.season DESC, pms.adv_value_over_replacement DESC;

-- ============================================================================
-- 3. TWO-WAY PLAYERS - Offensive & Defensive Impact
-- ============================================================================

-- Best two-way players (high OBPM and DBPM)
SELECT 
    pms.player_name,
    pms.team,
    pms.season,
    pms.position,
    ps.salary_formatted,
    pms.games_played,
    pms.pg_points,
    pms.adv_offensive_box_plus_minus as OBPM,
    pms.adv_defensive_box_plus_minus as DBPM,
    pms.adv_box_plus_minus as BPM,
    pms.adv_offensive_win_shares as OWS,
    pms.adv_defensive_win_shares as DWS,
    pms.adv_win_shares as WS,
    pms.pg_steals,
    pms.pg_blocks
FROM player_merged_stats pms
LEFT JOIN player_salaries ps ON pms.player_name = ps.player_name 
    AND pms.season = ps.season
WHERE pms.games_played >= 40
    AND pms.adv_offensive_box_plus_minus >= 2.0
    AND pms.adv_defensive_box_plus_minus >= 1.0
ORDER BY pms.adv_box_plus_minus DESC
LIMIT 30;

-- Defensive specialists
SELECT 
    pms.player_name,
    pms.team,
    pms.season,
    pms.position,
    pms.awards,
    pms.games_played,
    pms.adv_defensive_box_plus_minus as DBPM,
    pms.adv_defensive_win_shares as DWS,
    pms.pg_steals,
    pms.pg_blocks,
    pms.adv_steal_pct as STL_pct,
    pms.adv_block_pct as BLK_pct,
    pms.adv_defensive_rebound_pct as DRB_pct,
    CASE WHEN pms.awards LIKE '%DPOY%' THEN 'Yes' ELSE 'No' END as DPOY_candidate
FROM player_merged_stats pms
WHERE pms.games_played >= 40
    AND pms.adv_defensive_box_plus_minus >= 2.0
ORDER BY pms.adv_defensive_win_shares DESC
LIMIT 25;

-- ============================================================================
-- 4. EFFICIENCY MASTERS
-- ============================================================================

-- High efficiency, high volume scorers
SELECT 
    pms.player_name,
    pms.team,
    pms.season,
    ps.salary_formatted,
    pms.games_played,
    pms.pg_points,
    pms.pg_field_goal_pct as FG_pct,
    pms.pg_three_point_pct as three_pt_pct,
    pms.pg_effective_fg_pct as eFG_pct,
    pms.adv_true_shooting_pct as TS_pct,
    pms.adv_usage_pct as USG_pct,
    pms.adv_player_efficiency_rating as PER
FROM player_merged_stats pms
LEFT JOIN player_salaries ps ON pms.player_name = ps.player_name 
    AND pms.season = ps.season
WHERE pms.games_played >= 40
    AND pms.pg_points >= 15
    AND pms.adv_true_shooting_pct >= 0.600
    AND pms.adv_usage_pct >= 20
ORDER BY pms.adv_true_shooting_pct DESC, pms.pg_points DESC
LIMIT 30;

-- Best three-point shooters with volume
SELECT 
    pms.player_name,
    pms.team,
    pms.season,
    pms.games_played,
    pms.pg_three_pointers,
    pms.pg_three_point_attempts,
    pms.pg_three_point_pct as three_pt_pct,
    pms.total_three_pointers as total_3pm,
    pms.adv_three_point_attempt_rate as three_pt_rate,
    ps.salary_formatted
FROM player_merged_stats pms
LEFT JOIN player_salaries ps ON pms.player_name = ps.player_name 
    AND pms.season = ps.season
WHERE pms.games_played >= 40
    AND pms.pg_three_point_attempts >= 5
    AND pms.pg_three_point_pct >= 0.380
ORDER BY pms.pg_three_point_pct DESC
LIMIT 30;

-- ============================================================================
-- 5. TEAM ANALYSIS - Advanced Metrics
-- ============================================================================

-- Team performance aggregates by season
SELECT 
    pms.season,
    pms.team,
    COUNT(DISTINCT pms.player_name) as roster_count,
    SUM(ps.salary) as total_payroll,
    
    -- Performance aggregates
    ROUND(AVG(pms.pg_points), 2) as avg_ppg,
    ROUND(AVG(pms.pg_rebounds), 2) as avg_rpg,
    ROUND(AVG(pms.pg_assists), 2) as avg_apg,
    
    -- Advanced metrics
    ROUND(AVG(pms.adv_player_efficiency_rating), 2) as avg_PER,
    ROUND(AVG(pms.adv_true_shooting_pct), 3) as avg_TS_pct,
    ROUND(SUM(pms.adv_win_shares), 2) as total_WS,
    ROUND(SUM(pms.adv_value_over_replacement), 2) as total_VORP,
    ROUND(AVG(pms.adv_box_plus_minus), 2) as avg_BPM,
    
    -- Value metrics
    CASE 
        WHEN SUM(pms.adv_win_shares) > 0 THEN 
            ROUND(SUM(ps.salary) / SUM(pms.adv_win_shares), 0)
        ELSE NULL 
    END AS payroll_per_WS
    
FROM player_merged_stats pms
LEFT JOIN player_salaries ps ON pms.player_name = ps.player_name 
    AND pms.season = ps.season
WHERE pms.games_played >= 10
GROUP BY pms.season, pms.team
ORDER BY pms.season DESC, total_VORP DESC;

-- Most efficient team rosters (best payroll efficiency)
SELECT 
    pms.season,
    pms.team,
    COUNT(*) as player_count,
    SUM(ps.salary) as total_payroll,
    ROUND(SUM(pms.adv_win_shares), 2) as total_WS,
    ROUND(SUM(pms.adv_value_over_replacement), 2) as total_VORP,
    CASE 
        WHEN SUM(pms.adv_win_shares) > 0 THEN 
            ROUND(SUM(ps.salary) / SUM(pms.adv_win_shares), 0)
        ELSE NULL 
    END AS cost_per_WS,
    CASE 
        WHEN SUM(pms.adv_value_over_replacement) > 0 THEN 
            ROUND(SUM(ps.salary) / SUM(pms.adv_value_over_replacement), 0)
        ELSE NULL 
    END AS cost_per_VORP
FROM player_merged_stats pms
LEFT JOIN player_salaries ps ON pms.player_name = ps.player_name 
    AND pms.season = ps.season
WHERE pms.games_played >= 10 AND ps.salary IS NOT NULL
GROUP BY pms.season, pms.team
HAVING total_payroll > 0
ORDER BY cost_per_VORP ASC, cost_per_WS ASC
LIMIT 30;

-- ============================================================================
-- 6. POSITION-BASED COMPARISON
-- ============================================================================

-- Top players by position with advanced metrics
SELECT 
    pms.position,
    pms.player_name,
    pms.team,
    pms.season,
    ps.salary_formatted,
    pms.games_played,
    pms.pg_points,
    pms.pg_rebounds,
    pms.pg_assists,
    pms.adv_player_efficiency_rating as PER,
    pms.adv_true_shooting_pct as TS_pct,
    pms.adv_value_over_replacement as VORP,
    pms.adv_win_shares as WS
FROM player_merged_stats pms
LEFT JOIN player_salaries ps ON pms.player_name = ps.player_name 
    AND pms.season = ps.season
WHERE pms.games_played >= 40
    AND pms.position IS NOT NULL
ORDER BY pms.position, pms.adv_value_over_replacement DESC;

-- Average stats by position
SELECT 
    pms.position,
    pms.season,
    COUNT(*) as player_count,
    ROUND(AVG(ps.salary), 0) as avg_salary,
    ROUND(AVG(pms.pg_points), 2) as avg_ppg,
    ROUND(AVG(pms.pg_rebounds), 2) as avg_rpg,
    ROUND(AVG(pms.pg_assists), 2) as avg_apg,
    ROUND(AVG(pms.adv_player_efficiency_rating), 2) as avg_PER,
    ROUND(AVG(pms.adv_true_shooting_pct), 3) as avg_TS_pct,
    ROUND(AVG(pms.adv_usage_pct), 2) as avg_USG_pct,
    ROUND(AVG(pms.adv_value_over_replacement), 2) as avg_VORP
FROM player_merged_stats pms
LEFT JOIN player_salaries ps ON pms.player_name = ps.player_name 
    AND pms.season = ps.season
WHERE pms.games_played >= 40 AND pms.position IS NOT NULL
GROUP BY pms.position, pms.season
ORDER BY pms.season DESC, avg_VORP DESC;

-- ============================================================================
-- 7. AWARD WINNERS & ELITE RECOGNITION
-- ============================================================================

-- All-Star performance vs salary
SELECT 
    pms.player_name,
    pms.team,
    pms.season,
    pms.awards,
    ps.salary,
    ps.salary_rank,
    pms.games_played,
    pms.pg_points,
    pms.pg_rebounds,
    pms.pg_assists,
    pms.adv_player_efficiency_rating as PER,
    pms.adv_value_over_replacement as VORP,
    pms.adv_win_shares as WS,
    CASE WHEN pms.awards LIKE '%AS%' THEN 1 ELSE 0 END as is_allstar
FROM player_merged_stats pms
LEFT JOIN player_salaries ps ON pms.player_name = ps.player_name 
    AND pms.season = ps.season
WHERE pms.awards IS NOT NULL AND pms.awards LIKE '%AS%'
ORDER BY pms.season DESC, pms.adv_value_over_replacement DESC;

-- All-NBA First Team players
SELECT 
    pms.player_name,
    pms.team,
    pms.season,
    pms.position,
    pms.awards,
    ps.salary_formatted,
    ps.salary_rank,
    pms.pg_points,
    pms.pg_rebounds,
    pms.pg_assists,
    pms.adv_player_efficiency_rating as PER,
    pms.adv_true_shooting_pct as TS_pct,
    pms.adv_value_over_replacement as VORP,
    pms.adv_win_shares as WS,
    pms.adv_box_plus_minus as BPM
FROM player_merged_stats pms
LEFT JOIN player_salaries ps ON pms.player_name = ps.player_name 
    AND pms.season = ps.season
WHERE pms.awards LIKE '%NBA1%'
ORDER BY pms.season DESC, pms.adv_value_over_replacement DESC;

-- ============================================================================
-- 8. YEAR-OVER-YEAR COMPARISONS
-- ============================================================================

-- Player progression (compare consecutive seasons)
SELECT 
    curr.player_name,
    curr.season as current_season,
    prev.season as previous_season,
    curr.team as current_team,
    curr.age,
    
    -- Current season stats
    curr.pg_points as current_ppg,
    curr.adv_value_over_replacement as current_vorp,
    curr.adv_win_shares as current_ws,
    
    -- Previous season stats
    prev.pg_points as previous_ppg,
    prev.adv_value_over_replacement as previous_vorp,
    prev.adv_win_shares as previous_ws,
    
    -- Changes
    ROUND(curr.pg_points - prev.pg_points, 2) as ppg_change,
    ROUND(curr.adv_value_over_replacement - prev.adv_value_over_replacement, 2) as vorp_change,
    ROUND(curr.adv_win_shares - prev.adv_win_shares, 2) as ws_change
    
FROM player_merged_stats curr
INNER JOIN player_merged_stats prev 
    ON curr.player_name = prev.player_name
    AND curr.season = CASE 
        WHEN prev.season = '2022-23' THEN '2023-24'
        WHEN prev.season = '2023-24' THEN '2024-25'
    END
WHERE curr.games_played >= 40 AND prev.games_played >= 40
ORDER BY vorp_change DESC
LIMIT 30;

-- ============================================================================
-- 9. USAGE & ROLE ANALYSIS
-- ============================================================================

-- High usage players
SELECT 
    pms.player_name,
    pms.team,
    pms.season,
    pms.games_played,
    pms.pg_points,
    pms.adv_usage_pct as USG_pct,
    pms.adv_true_shooting_pct as TS_pct,
    pms.adv_turnover_pct as TOV_pct,
    pms.adv_player_efficiency_rating as PER,
    pms.adv_value_over_replacement as VORP,
    ps.salary_formatted
FROM player_merged_stats pms
LEFT JOIN player_salaries ps ON pms.player_name = ps.player_name 
    AND pms.season = ps.season
WHERE pms.games_played >= 40
    AND pms.adv_usage_pct >= 28
ORDER BY pms.adv_usage_pct DESC
LIMIT 30;

-- Low usage, high efficiency role players (potential value picks)
SELECT 
    pms.player_name,
    pms.team,
    pms.season,
    pms.games_played,
    pms.pg_points,
    pms.adv_usage_pct as USG_pct,
    pms.adv_true_shooting_pct as TS_pct,
    pms.adv_player_efficiency_rating as PER,
    pms.adv_value_over_replacement as VORP,
    ps.salary_formatted,
    ps.salary_rank
FROM player_merged_stats pms
LEFT JOIN player_salaries ps ON pms.player_name = ps.player_name 
    AND pms.season = ps.season
WHERE pms.games_played >= 40
    AND pms.adv_usage_pct < 20
    AND pms.adv_true_shooting_pct >= 0.600
    AND pms.adv_player_efficiency_rating >= 15
ORDER BY pms.adv_value_over_replacement DESC
LIMIT 30;

-- ============================================================================
-- 10. SPECIAL STATISTICAL ACHIEVEMENTS
-- ============================================================================

-- Triple-double season averages
SELECT 
    pms.player_name,
    pms.team,
    pms.season,
    pms.games_played,
    pms.pg_points,
    pms.pg_rebounds,
    pms.pg_assists,
    pms.total_triple_doubles,
    pms.adv_value_over_replacement as VORP,
    ps.salary_formatted
FROM player_merged_stats pms
LEFT JOIN player_salaries ps ON pms.player_name = ps.player_name 
    AND pms.season = ps.season
WHERE (pms.pg_points >= 10 AND pms.pg_rebounds >= 10 AND pms.pg_assists >= 10)
    OR pms.total_triple_doubles >= 5
ORDER BY pms.total_triple_doubles DESC, pms.adv_value_over_replacement DESC;

-- 50-40-90 club (or close)
SELECT 
    pms.player_name,
    pms.team,
    pms.season,
    pms.games_played,
    pms.pg_points,
    pms.pg_field_goal_pct as FG_pct,
    pms.pg_three_point_pct as three_pt_pct,
    pms.pg_free_throw_pct as FT_pct,
    pms.adv_true_shooting_pct as TS_pct,
    ps.salary_formatted
FROM player_merged_stats pms
LEFT JOIN player_salaries ps ON pms.player_name = ps.player_name 
    AND pms.season = ps.season
WHERE pms.games_played >= 50
    AND pms.pg_field_goal_pct >= 0.480
    AND pms.pg_three_point_pct >= 0.380
    AND pms.pg_free_throw_pct >= 0.850
ORDER BY pms.season DESC, 
    (pms.pg_field_goal_pct + pms.pg_three_point_pct + pms.pg_free_throw_pct) DESC;


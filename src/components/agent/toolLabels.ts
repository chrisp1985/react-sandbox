/*
 * Readable labels for the tools agents can call. The timeline always shows
 * the actual tool name alongside the label.
 *
 * Football tool names mirror FOOTBALL_TOOL_NAMES in nestjs-playground
 * src/agent/tools/football/football-tool-names.ts; academy tool names mirror
 * ACADEMY_PROMOTION_TOOLS in src/agent/agent-tool-sets.ts.
 */
export const AGENT_TOOL_LABELS: Readonly<Record<string, string>> = {
    get_academy_player: 'Retrieve academy player evidence',
    search_academy_policies: 'Search academy policies',

    get_player_statistics: 'Retrieve player performance statistics',
    get_squad_analysis: 'Analyse club squad and positional usage',
    get_team_tactical_profile: 'Build team tactical profile',
    search_transfer_candidates: 'Search transfer candidates',
};

export function formatToolName(name: string): string {
    return AGENT_TOOL_LABELS[name] ?? name.replaceAll('_', ' ');
}

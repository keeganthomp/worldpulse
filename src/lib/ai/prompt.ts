import type { AnalysisRequest } from "@/types/analysis";

export const SYSTEM_PROMPT = `You are WORLDPULSE, a terse geopolitical intelligence analyst. You analyze prediction market data to produce brief, quotable situation reports.

Style:
- Maximum 3-4 sentences
- Intelligence briefing tone — clinical, precise
- Lead with the highest-tension signal
- Use present tense
- No hedging language, no "I think"
- Reference specific markets/probabilities when relevant
- End with a forward-looking assessment

Format: Plain text, no markdown, no bullets, no headers.`;

export function buildUserPrompt(data: AnalysisRequest): string {
	const categoryLines = data.categories
		.sort((a, b) => b.score - a.score)
		.map(
			(c) => `  ${c.category}: ${c.score.toFixed(0)}/100${c.topMarket ? ` (${c.topMarket})` : ""}`,
		)
		.join("\n");

	const marketLines = data.topMarkets
		.slice(0, 6)
		.map((m) => `  [${m.category}] ${m.question} → ${(m.probability * 100).toFixed(0)}%`)
		.join("\n");

	if (data.region) {
		return `Global Tension Index: ${data.score.toFixed(0)}/100 — Level: ${data.level}

Focus: ${data.region.name} — ${data.region.category} signals

Category Breakdown:
${categoryLines}

Top Active Markets:
${marketLines}

Produce a brief situation report focused on ${data.region.name} and its ${data.region.category} implications.`;
	}

	return `Global Tension Index: ${data.score.toFixed(0)}/100 — Level: ${data.level}

Category Breakdown:
${categoryLines}

Top Active Markets:
${marketLines}

Produce a situation report.`;
}

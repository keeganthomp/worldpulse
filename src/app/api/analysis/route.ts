import { anthropic } from "@ai-sdk/anthropic";
import { streamText } from "ai";
import type { AnalysisRequest } from "@/types/analysis";
import { SYSTEM_PROMPT, buildUserPrompt } from "@/lib/ai/prompt";

export const runtime = "edge";

export async function POST(request: Request) {
	try {
		const body = await request.json();
		const data: AnalysisRequest = body;
		const userPrompt = buildUserPrompt(data);

		const result = streamText({
			model: anthropic("claude-sonnet-4-6"),
			system: SYSTEM_PROMPT,
			prompt: userPrompt,
			maxOutputTokens: 300,
		});

		return result.toTextStreamResponse();
	} catch (error) {
		console.error("[api/analysis]", error);
		return new Response("Internal error", { status: 500 });
	}
}

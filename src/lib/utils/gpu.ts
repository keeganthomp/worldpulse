import { getGPUTier } from "detect-gpu";

export type QualityLevel = "high" | "medium" | "low";

let cachedQuality: QualityLevel | null = null;

export async function getQualityLevel(): Promise<QualityLevel> {
	if (cachedQuality) return cachedQuality;

	try {
		const gpuTier = await getGPUTier();

		if (gpuTier.tier >= 3) {
			cachedQuality = "high";
		} else if (gpuTier.tier === 2) {
			cachedQuality = "medium";
		} else {
			cachedQuality = "low";
		}
	} catch {
		// Default to medium if detection fails
		cachedQuality = "medium";
	}

	return cachedQuality;
}

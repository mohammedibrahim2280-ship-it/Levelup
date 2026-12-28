export interface RoadmapInput {
  title: string;
  description: string;
  category: string;
  currentLevel: string;
  targetOutcome: string;
  targetDeadline: string;
  dailyMinutes: number;
  daysPerWeek: number;
  commitments: string;
  difficulty: string;
  instructions: string;
}

export interface AIProvider {
  generateRoadmap(input: RoadmapInput): Promise<unknown>;
  generateRecovery(input: Record<string, unknown>): Promise<unknown>;
}

export class GeminiProvider implements AIProvider {
  private readonly apiKey = process.env.GEMINI_API_KEY;
  private readonly model = process.env.GEMINI_MODEL ?? "gemini-2.0-flash";

  async generateRoadmap(input: RoadmapInput) {
    if (!this.apiKey) {
      throw new Error("GEMINI_API_KEY is not configured");
    }
    return this.request("Generate a realistic, structured LevelUp mission roadmap.", input);
  }

  async generateRecovery(input: Record<string, unknown>) {
    if (!this.apiKey) {
      throw new Error("GEMINI_API_KEY is not configured");
    }
    return this.request("Generate a safe recovery plan that preserves completed progress and deadlines where feasible.", input);
  }

  private async request(systemPrompt: string, payload: unknown) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          generationConfig: { responseMimeType: "application/json" },
          contents: [{ role: "user", parts: [{ text: JSON.stringify(payload) }] }],
        }),
      },
    );
    if (!response.ok) throw new Error("Gemini request failed");
    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return JSON.parse(text);
  }
}

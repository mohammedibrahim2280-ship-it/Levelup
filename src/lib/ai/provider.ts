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
  generateRecoveryPlan(input: Record<string, unknown>): Promise<unknown>;
  coachResponse(input: Record<string, unknown>): Promise<unknown>;
  analyseProgress(input: Record<string, unknown>): Promise<unknown>;
  generateReport(input: Record<string, unknown>): Promise<unknown>;
  checkConnection(): Promise<{ connected: boolean; message: string }>;
}

export type AIProviderMode = "rule" | "free" | "gemini" | "local";

export class GeminiProvider implements AIProvider {
  constructor(
    private readonly apiKey: string,
    private readonly model = process.env.GEMINI_MODEL ?? "gemini-2.0-flash",
  ) {}

  async checkConnection() {
    if (!this.apiKey) return { connected: false, message: "Gemini API key is not configured" };
    const response = await this.request("Return only {\"ok\":true}.", { ping: true });
    return { connected: true, message: response ? "Gemini connection successful" : "Gemini returned no response" };
  }

  generateRoadmap(input: RoadmapInput) {
    return this.request("Generate a realistic, structured LevelUp mission roadmap as JSON.", input);
  }

  generateRecoveryPlan(input: Record<string, unknown>) {
    return this.request("Generate a safe recovery plan that preserves completed progress and deadlines where feasible. Return JSON.", input);
  }

  coachResponse(input: Record<string, unknown>) {
    return this.request("Act as an encouraging evidence-friendly LevelUp coach. Never claim to provide medical care. Return JSON.", input);
  }

  analyseProgress(input: Record<string, unknown>) {
    return this.request("Analyse goal feasibility and life balance. Return structured JSON with risks and practical recommendations.", input);
  }

  generateReport(input: Record<string, unknown>) {
    return this.request("Generate a truthful weekly or monthly progress report from the supplied data. Return JSON.", input);
  }

  private async request(systemPrompt: string, payload: unknown) {
    if (!this.apiKey) throw new Error("Gemini API key is not configured");

    for (let attempt = 0; attempt < 2; attempt++) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20_000);
      try {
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
            signal: controller.signal,
          },
        );
        if (!response.ok) {
          const status = response.status;
          if (status === 429) throw new Error("AI provider rate limit reached. Try again later or use another provider.");
          throw new Error(`Gemini request failed (${status})`);
        }
        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) throw new Error("Gemini returned an empty response");
        return JSON.parse(text);
      } catch (error) {
        if (attempt === 1 || (error instanceof Error && error.message.includes("rate limit"))) throw error;
        await new Promise((resolve) => setTimeout(resolve, 500));
      } finally {
        clearTimeout(timeout);
      }
    }
    throw new Error("Gemini request failed");
  }
}

export class LocalAIProvider implements AIProvider {
  constructor(private readonly baseUrl: string, private readonly model = "local-model") {}

  private async request(payload: unknown) {
    if (!this.baseUrl) throw new Error("Local AI endpoint is not configured");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);
    try {
      const response = await fetch(`${this.baseUrl.replace(/\/$/, "")}/v1/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: this.model,
          response_format: { type: "json_object" },
          messages: [{ role: "user", content: JSON.stringify(payload) }],
          temperature: 0.2,
        }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`Local AI request failed (${response.status})`);
      const data = await response.json();
      const text = data.choices?.[0]?.message?.content;
      if (!text) throw new Error("Local AI returned an empty response");
      return JSON.parse(text);
    } finally {
      clearTimeout(timeout);
    }
  }

  async checkConnection() {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5_000);
      const response = await fetch(`${this.baseUrl.replace(/\/$/, "")}/v1/models`, { signal: controller.signal });
      clearTimeout(timeout);
      return response.ok
        ? { connected: true, message: "Local AI connection successful" }
        : { connected: false, message: `Local AI endpoint returned ${response.status}` };
    } catch {
      return { connected: false, message: "Could not reach the local AI endpoint" };
    }
  }

  generateRoadmap(input: RoadmapInput) { return this.request({ task: "generateRoadmap", input }); }
  generateRecoveryPlan(input: Record<string, unknown>) { return this.request({ task: "generateRecoveryPlan", input }); }
  coachResponse(input: Record<string, unknown>) { return this.request({ task: "coachResponse", input }); }
  analyseProgress(input: Record<string, unknown>) { return this.request({ task: "analyseProgress", input }); }
  generateReport(input: Record<string, unknown>) { return this.request({ task: "generateReport", input }); }
}

import { generateObject, LanguageModel } from "ai";
import { topicSchema } from "@/lib/ai-schema";
import { createOpenAI } from "@ai-sdk/openai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";

interface GenerateRequestBody {
  rawText: string;
  provider: "openai" | "anthropic" | "google" | "local";
  modelName: string;
  baseUrl?: string;
}

export async function POST(req: Request) {
  try {
    const body = await req.json() as GenerateRequestBody;
    const { rawText, provider, modelName, baseUrl } = body;

    // Get API key from header for non-local providers
    const apiKey = req.headers.get("x-api-key");

    // Validate API key for non-local providers
    if (provider !== "local" && !apiKey) {
      return Response.json(
        { error: "API key is required for this provider" },
        { status: 401 }
      );
    }

    // Create model instance based on provider using factory pattern
    let model: LanguageModel;

    switch (provider) {
      case "openai":
        const openai = createOpenAI({ apiKey: apiKey! });
        model = openai(modelName);
        break;

      case "anthropic":
        const anthropic = createAnthropic({ apiKey: apiKey! });
        model = anthropic(modelName);
        break;

      case "google":
        const google = createGoogleGenerativeAI({ apiKey: apiKey! });
        model = google(modelName);
        break;

      case "local":
        // Local LLMs (Ollama, LM Studio) use OpenAI-compatible API
        const localClient = createOpenAI({
          baseURL: baseUrl || "http://localhost:11434/v1",
          apiKey: "not-needed", // Local providers typically don't require API keys
        });
        model = localClient(modelName);
        break;

      default:
        return Response.json(
          { error: `Unsupported provider: ${provider}` },
          { status: 400 }
        );
    }

    // Generate structured output using the AI SDK
    const result = await generateObject({
      model,
      schema: topicSchema,
      prompt: `Analyze the following text for an English learning card:\n\n${rawText}`,
    });

    // Return the generated object matching topicSchema
    return Response.json(result.object);

  } catch (error) {
    console.error("Error generating content:", error);

    // Handle specific error types
    if (error instanceof Error) {
      return Response.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return Response.json(
      { error: "An unknown error occurred while generating content" },
      { status: 500 }
    );
  }
}

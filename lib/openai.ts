import { createOpenAI } from "@ai-sdk/openai";

// OPENAI_BASE_URL is optional: set it to use any OpenAI-compatible server.
export const openai = createOpenAI({ baseURL: process.env.OPENAI_BASE_URL || undefined });

import "server-only";
import { embed, embedMany } from "ai";
import { openai } from "@ai-sdk/openai";

const modelName = process.env.OPENAI_EMBEDDING_MODEL ?? "text-embedding-3-small";

export async function embedTexts(values: string[]) {
  const { embeddings } = await embedMany({ model: openai.embedding(modelName), values });
  return embeddings;
}

export async function embedQuery(value: string) {
  const { embedding } = await embed({ model: openai.embedding(modelName), value });
  return embedding;
}

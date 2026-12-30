import { env } from "$amplify/env/ask-ai";
import type { Schema } from "../resource";

export const handler: Schema["askBedrock"]["functionHandler"] = async (event) => {
  const ingredients = (event.arguments.ingredients ?? []).join(", ");

  const res = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-6-luna",
      input: `Suggest a recipe idea using these ingredients: ${ingredients}. Reply in plain text without Markdown. Include a title, an ingredient list and numbered steps.`,
    }),
  });

  const data: any = await res.json();
  if (!res.ok) {
    return { body: null, error: data.error?.message ?? "OpenAI request failed" };
  }

  const text = (data.output ?? [])
    .flatMap((item: any) => item.content ?? [])
    .filter((part: any) => part.type === "output_text")
    .map((part: any) => part.text)
    .join("");

  return { body: text, error: null };
};
import { defineFunction, secret } from "@aws-amplify/backend";

export const askAi = defineFunction({
  name: "ask-ai",
  entry: "./handler.ts",
  timeoutSeconds: 30,
  environment: { OPENAI_API_KEY: secret("OPENAI_API_KEY") },
});
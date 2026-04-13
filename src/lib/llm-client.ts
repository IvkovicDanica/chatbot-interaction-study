import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function streamChat(messages: LLMMessage[]) {
  const stream = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages,
    stream: true,
    max_tokens: 500,
    temperature: 0.7,
  });

  return stream;
}

export async function generateResponse(messages: LLMMessage[]): Promise<string> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages,
    max_tokens: 500,
    temperature: 0.7,
  });

  return response.choices[0]?.message?.content ?? "";
}

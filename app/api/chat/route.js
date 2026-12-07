
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function POST(request) {
  try {
    const { messages } = await request.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      return Response.json(
        { error: "Please provide a message." },
        { status: 400 }
      );
    }

    const history = messages.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.text }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: history,
      config: {
        systemInstruction:
          "You are a friendly, helpful general-purpose AI assistant. Answer questions clearly, accurately and politely. Use Markdown formatting when useful.",
      },
    });

    return Response.json({
      reply: response.text,
    });

  } catch (error) {
    console.error("Gemini API Error:", error);

    return Response.json(
      {
        error: error.message || "Unknown API error",
      },
      { status: 500 }
    );
  }
}

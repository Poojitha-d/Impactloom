import { NextRequest, NextResponse } from "next/server";
import { generateText } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const { question, context } = await req.json();

    if (!question || !context) {
      return NextResponse.json({ error: "Missing question or context" }, { status: 400 });
    }

    // Format the CSR project context
    const prompt = `
      You are an expert assistant for a Corporate Social Responsibility (CSR) project. Use the provided data to answer questions concisely and accurately.

      ## Project Overview:
      ${context.overview}

      ## Analysis:
      ${context.analysis}

      ## Reports:
      ${context.reports}

      ## Documents:
      ${context.documents.map((doc: any) => doc.content).join("\n\n")}

      Question: ${question}
      Answer:
    `;

    // Call Google Gemini API
    const answer = await generateText(prompt);

    return NextResponse.json({ answer: answer || "No valid response." });
  } catch (error: any) {
    console.error("Chatbot route error:", error);
    return NextResponse.json(
      { error: "Internal Server Error", details: error?.message || String(error) },
      { status: 500 }
    );
  }
}

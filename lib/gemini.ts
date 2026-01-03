// lib/gemini.ts

interface AIResponse {
  logic: string;
  improvement: string;
}

export async function generateProblemNotes(userCode: string): Promise<AIResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    return { logic: "API Key Missing", improvement: "Check server logs." };
  }

  // UPDATED: Using a model from your allowed list
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`;

  const prompt = `
    You are a coding tutor. Analyze the following code snippet provided by a student.
    
    Code:
    ${userCode}

    Please provide a response in strict JSON format with exactly two keys:
    1. "logic": A concise summary of the logic used in the code (max 2 sentences).
    2. "improvement": One specific tip to improve time complexity, space complexity, or code readability.

    Do NOT wrap the output in markdown code blocks. Just return the raw JSON string.
  `;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ API ERROR: ${response.status} - ${errorText}`);
      throw new Error(`Gemini API Error: ${response.status}`);
    }

    const data = await response.json();
    
    // Parse response
    const rawText = data.candidates[0].content.parts[0].text;
    const cleanedText = rawText.replace(/```json/g, "").replace(/```/g, "").trim();
    
    return JSON.parse(cleanedText) as AIResponse;

  } catch (error) {
    console.error("❌ GEMINI FETCH ERROR:", error);
    return {
      logic: "Could not generate logic summary at this time.",
      improvement: "No improvement tips available."
    };
  }
}
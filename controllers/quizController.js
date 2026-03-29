const { GoogleGenerativeAI } = require("@google/generative-ai");
const pdf = require("pdf-parse");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.generateQuiz = async (req, res) => {
  try {
    const { topic, count, difficulty } = req.body;
    const questionCount = parseInt(count) || 10;
    let contextText = "";

    if (req.file) {
      const data = await pdf(req.file.buffer);
      contextText = `Context: ${data.text}`;
    }

    const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash",
        generationConfig: { responseMimeType: "application/json" }
    });

    const prompt = `
      Act as a Senior University Professor.
      Create exactly ${questionCount} high-quality MCQs about "${topic}".
      Difficulty: ${difficulty}. 
      
      Requirements:
      1. Use clear, academic language.
      2. Each question MUST have exactly 4 plausible options.
      3. Options should not be obvious; they must test deep understanding.
      4. Ensure you generate ALL ${questionCount} questions.

      ${contextText ? "Base questions ONLY on the provided notes." : ""}

      Format: JSON array of objects with "question", "options" (array of 4), and "answer" (index 0-3).
    `;

    const result = await model.generateContent(prompt);
    let rawText = result.response.text().trim();

    // Remove markdown
    rawText = rawText.replace(/```json/g, "").replace(/```/g, "").trim();

    const questions = JSON.parse(rawText);
    res.status(200).json({ data: questions });

  } catch (error) {
    console.error("Gemini Controller Error:", error);
    res.status(500).json({ error: "Failed to generate quality questions." });
  }
};
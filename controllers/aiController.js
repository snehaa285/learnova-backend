const { GoogleGenerativeAI } = require("@google/generative-ai");

// 🚨 Quick security tip: You left your real API key in the code! 
// I highly recommend moving this to your .env file as process.env.GEMINI_API_KEY before deploying!
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "AIzaSyBIdVSAW6gDsefzCWxjp00uXx_KIaXmUko");

// ==========================================
// 1. AI CHATBOT FUNCTION (Your original code)
// ==========================================
const chatWithAI = async (req, res) => {
  const { prompt, mode, language } = req.body;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const currentMode = mode || "Study Mode";
    const currentLang = language || "English";

    const masterPrompt = `
      You are Learnova AI, an advanced educational platform.
      Your current personality/role is: ${currentMode}. 
      
      CRITICAL RULE: You MUST write your ENTIRE response in ${currentLang}. 
      Even if the user types their question in English, you must translate your thoughts and reply ONLY in ${currentLang}. 
      If explaining technical concepts, ensure they are easy to understand in ${currentLang}.
      
      Here is the user's question:
      "${prompt}"
    `;

    const result = await model.generateContent(masterPrompt);
    const text = result.response.text();

    res.json({ success: true, answer: text });
    
  } catch (error) {
    console.error("CRITICAL AI ERROR:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 2. AI MOCK TEST FUNCTION (The New Engine 🚀)
// ==========================================
const generateQuiz = async (req, res) => {
  const { topic, difficulty } = req.body;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // 🧠 JSON ENFORCEMENT PROMPT: We tell Gemini exactly how to format the data
    const quizPrompt = `
      You are an expert exam writer. Generate a ${difficulty} level multiple-choice quiz about "${topic}".
      You MUST return exactly 5 questions.
      
      CRITICAL: You must reply ONLY with a valid JSON array. Do not include markdown formatting, backticks, or introductory text.
      
      Format your response exactly like this example:
      [
        {
          "question": "What is the capital of France?",
          "options": ["London", "Berlin", "Paris", "Madrid"],
          "correctAnswer": "Paris"
        }
      ]
    `;

    const result = await model.generateContent(quizPrompt);
    let rawText = result.response.text();

    // Defensive parsing: Just in case Gemini adds ```json to the response
    rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    // Convert the AI's string into a real JavaScript array
    const questions = JSON.parse(rawText);

    // Send the array to the React frontend!
    res.json({ questions });

  } catch (error) {
    console.error("🔥 QUIZ GENERATION ERROR:", error);
    res.status(500).json({ message: "AI failed to synthesize the exam." });
  }
};

// Export BOTH functions!
module.exports = { chatWithAI, generateQuiz };
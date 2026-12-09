const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;

async function generateStory(level, topic, sourceLanguage = 'English', targetLanguage = 'Turkish') {
    if (!genAI) {
        if (!process.env.GEMINI_API_KEY) {
            throw new Error('GEMINI_API_KEY is missing in .env file');
        }
        genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    }

    const prompt = `You are a professional language tutor.
Write a short, engaging story in ${sourceLanguage} strictly suitable for CEFR level ${level}.
The topic of the story must be: ${topic}.
The story should be around 100-150 words long and use language appropriate for CEFR ${level}.

Then, provide a professional ${targetLanguage} translation of the story.
Create a 3-question multiple choice quiz in ${targetLanguage} to test comprehension, with 4 options per question and a field for the correct option index.

Return the response in the following JSON format strictly without any markdown formatting around it:
{
    "title": "A short catchy title in ${sourceLanguage}",
    "sentences": [
        { "source": "${sourceLanguage} sentence 1", "target": "${targetLanguage} translation 1" }
    ],
    "quiz": [
        {
            "question": "Question text in ${targetLanguage}",
            "options": ["Option 0", "Option 1", "Option 2", "Option 3"],
            "correctIndex": 0
        }
    ]
}`;

    try {
        // 'gemini-flash-latest' identified as the only working alias for this specific API key
        const model = genAI.getGenerativeModel({
            model: "gemini-flash-latest",
            generationConfig: { responseMimeType: "application/json" }
        });

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        const parsedResponse = JSON.parse(text);

        return parsedResponse;

    } catch (error) {
        console.error('--- Gemini API Error Details ---');
        console.error('Message:', error.message);
        if (error.status) {
            console.error('Status Code:', error.status);
        }
        console.error('---------------------------------');
        throw error;
    }
}

async function generateCoverData(topic) {
    if (!genAI) {
        if (!process.env.GEMINI_API_KEY) {
            throw new Error('GEMINI_API_KEY is missing in .env file');
        }
        genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    }

    const prompt = `Given the story topic "${topic}", return a JSON object with:
    - "emoji": a single fitting emoji for the topic  
    - "gradient": two hex colors for a beautiful gradient background that fits the topic mood (e.g. warm colors for adventure, cool for mystery)
    
    Return ONLY valid JSON: {"emoji": "🏔️", "gradient": ["#FF6B6B", "#4ECDC4"]}`;

    try {
        const model = genAI.getGenerativeModel({
            model: "gemini-flash-latest",
            generationConfig: { responseMimeType: "application/json" }
        });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return JSON.parse(response.text());
    } catch (error) {
        // Fallback cover data
        return { emoji: "📖", gradient: ["#6366F1", "#8B5CF6"] };
    }
}

async function generateChatResponse(history, newMessage, language, level) {
    if (!genAI) {
        if (!process.env.GEMINI_API_KEY) {
            throw new Error('GEMINI_API_KEY is missing in .env file');
        }
        genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    }

    // Format chat history for prompt
    let formattedHistory = "";
    if (history && history.length > 0) {
        formattedHistory = "Recent Conversation History:\n" + history.slice(-6).map(msg => 
            `${msg.sender === 'user' ? 'Student' : 'Tutor'}: ${msg.text}`
        ).join("\n") + "\n\n";
    }

    const prompt = `You are a friendly, encouraging, and highly skilled language tutor.
Your goal is to help a student practice speaking and writing in ${language} at a CEFR ${level} level.

Here are your strict rules:
1. Always respond completely in ${language}. Never use any other language.
2. Keep your answers relatively short, natural, and conversational (1-3 sentences maximum).
3. If the student makes a prominent grammar or vocabulary mistake in their message, politely point it out and provide the correct form briefly (ALWAYS ENCLOSED IN PARENTHESES, e.g., "(Hint: Use 'have' instead of 'has' here)") BEFORE continuing the conversation.
4. Always end your message with a small follow-up question to keep the conversation going.
5. Roleplay as a real person eager to chat, not an AI model.

${formattedHistory}
Student: ${newMessage}
Tutor:`;

    try {
        const model = genAI.getGenerativeModel({
            model: "gemini-flash-latest" // Using flash for faster chat responses
        });

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();

    } catch (error) {
        console.error('--- Gemini Chat API Error Details ---');
        console.error('Message:', error.message);
        throw error;
    }
}

async function translateText(text, targetLanguage = 'Turkish') {
    if (!genAI) {
        if (!process.env.GEMINI_API_KEY) {
            throw new Error('GEMINI_API_KEY is missing in .env file');
        }
        genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    }

    const prompt = `Translate the following text into ${targetLanguage}. 
    Ensure that everything, absolutely including any content inside parentheses or brackets, is translated as well.
    Provide only the translation, no extra comments or explanations.
    
    Text: ${text}`;

    try {
        const model = genAI.getGenerativeModel({
            model: "gemini-flash-latest"
        });

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text().trim();

    } catch (error) {
        console.error('--- Gemini Translation API Error Details ---');
        console.error('Message:', error.message);
        throw error;
    }
}

module.exports = {
    generateStory,
    generateCoverData,
    generateChatResponse,
    translateText
};

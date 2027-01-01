const { GoogleGenerativeAI } = require('@google/generative-ai');
const { validateStory } = require('./ollamaStoryService');

let genAI = null;

async function generateStory(level, topic, sourceLanguage = 'English', targetLanguage = 'Turkish') {
    if (!genAI) {
        if (!process.env.GEMINI_API_KEY) {
            throw new Error('GEMINI_API_KEY is missing in .env file');
        }
        genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    }

    const prompt = `You are a professional English-language tutor. Create one complete language-learning story.
Write a coherent story containing 12 to 15 complete sentences in ${sourceLanguage}, suitable for CEFR ${level}, about this topic: ${JSON.stringify(topic)}.
Use one complete sentence per array item. Translate every sentence naturally into ${targetLanguage}; preserve its meaning, names, tense, and speaker. The story must have a beginning, development, and ending with specific events and motivations.
Create exactly five distinct comprehension questions in ${targetLanguage}. Cover an explicit detail, event order, a character's reason, a supported inference, and the main idea. Every question must be answerable from the story. Give each question four plausible, distinct options of the same grammatical type and exactly one correct answer. Use correctIndex values from 0 to 3 and vary the answer positions. Do not use filler answers such as "I don't know", "none of the above", "bilmiyorum", or "hepsi".
Also provide a concise ${targetLanguage} summary and exactly three useful learning points grounded in this story.
Return only a JSON object with this exact shape and no Markdown:
{"title":"...","sentences":[{"source":"...","target":"..."}],"quiz":[{"question":"...","options":["...","...","...","..."],"correctIndex":0}],"info":{"summary":"...","keyPoints":["...","...","..."]}}`;

    try {
        const model = genAI.getGenerativeModel({
            model: process.env.GEMINI_MODEL || 'gemini-flash-latest',
            generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 8192, temperature: 0.3 },
        });
        let validationError;
        for (let attempt = 0; attempt < 2; attempt += 1) {
            const retryPrompt = attempt
                ? `${prompt}\nThe previous JSON failed validation: ${validationError.message}. Regenerate the complete object and satisfy every requirement.`
                : prompt;
            const result = await model.generateContent(retryPrompt);
            const response = await result.response;
            try {
                return validateStory(JSON.parse(response.text()), sourceLanguage, targetLanguage);
            } catch (error) {
                validationError = error;
            }
        }
        throw validationError;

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

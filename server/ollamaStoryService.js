const textField = { type: 'string', minLength: 1 };
const storySchema = {
    type: 'object',
    properties: {
        title: textField,
        sentences: { type: 'array', minItems: 12, maxItems: 15, items: {
            type: 'object', properties: { source: textField, target: textField },
            required: ['source', 'target']
        } },
        quiz: { type: 'array', minItems: 5, maxItems: 5, items: {
            type: 'object', properties: {
                question: textField,
                options: { type: 'array', minItems: 4, maxItems: 4, items: textField },
                correctIndex: { type: 'integer', minimum: 0, maximum: 3 }
            }, required: ['question', 'options', 'correctIndex']
        } },
        info: { type: 'object', properties: {
            summary: textField,
            keyPoints: { type: 'array', minItems: 3, maxItems: 3, items: textField }
        }, required: ['summary', 'keyPoints'] }
    },
    required: ['title', 'sentences', 'quiz', 'info']
};

function isEnglishText(text) {
    const words = (text.toLowerCase().match(/[a-zçğıöşü]+/g) || []);
    const markers = new Set(['the', 'a', 'an', 'is', 'was', 'were', 'he', 'she', 'they',
        'his', 'her', 'and', 'to', 'in', 'at', 'it', 'of', 'with', 'on', 'had', 'there']);
    const turkish = new Set(['bir', 've', 'bu', 'çok', 'için', 'ile', 'ona', 'ben', 'dedi',
        'olduğunu', 'vardı', 'gibi', 'sonra', 'olarak', 'ama', 'daha', 'onu', 'evine']);
    const englishCount = words.filter(w => markers.has(w)).length;
    const turkishCount = words.filter(w => turkish.has(w)).length;
    return englishCount >= 3 && englishCount > turkishCount * 2;
}

function normalizeAnswer(text) {
    return text.normalize('NFKC').trim().toLocaleLowerCase('tr')
        .replace(/[.!?…]+$/u, '').replace(/\s+/gu, ' ');
}

const placeholderAnswers = new Set([
    'bilmiyorum', 'hiçbiri', 'hepsi', 'yok', "i don't know", 'i don’t know',
    'none of the above', 'all of the above', 'not sure', 'unknown'
]);

function validateStory(story, sourceLanguage, targetLanguage) {
    if (!story || typeof story.title !== 'string' || !story.title.trim() ||
        !Array.isArray(story.sentences) || story.sentences.length < 12 || story.sentences.length > 15 ||
        story.sentences.some(s => !s || typeof s.source !== 'string' || !s.source.trim() ||
            typeof s.target !== 'string' || !s.target.trim()) ||
        !Array.isArray(story.quiz) || story.quiz.length !== 5 ||
        story.quiz.some(q => !q || typeof q.question !== 'string' || !q.question.trim() ||
            !Array.isArray(q.options) || q.options.length !== 4 ||
            q.options.some(o => typeof o !== 'string' || !o.trim()) ||
            new Set(q.options.map(o => o.trim().toLowerCase())).size !== 4 ||
            !Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex > 3) ||
        new Set(story.quiz.map(q => q.question.trim().toLowerCase())).size !== 5) {
        throw new Error('AI provider returned an invalid story or quiz.');
    }
    for (const question of story.quiz) {
        const options = question.options.map(normalizeAnswer);
        if (new Set(options).size !== 4 || options.some(option => placeholderAnswers.has(option))) {
            throw new Error('AI provider returned duplicate or placeholder quiz options.');
        }
    }
    const sources = story.sentences.map(sentence => normalizeAnswer(sentence.source));
    const targets = story.sentences.map(sentence => normalizeAnswer(sentence.target));
    if (new Set(sources).size !== sources.length || new Set(targets).size !== targets.length) {
        throw new Error('AI provider returned repeated story sentences.');
    }
    if (!story.info || typeof story.info.summary !== 'string' || !story.info.summary.trim() ||
        !Array.isArray(story.info.keyPoints) || story.info.keyPoints.length !== 3 ||
        story.info.keyPoints.some(p => typeof p !== 'string' || !p.trim())) {
        throw new Error('AI provider returned invalid story information.');
    }
    if (sourceLanguage === 'English' && !isEnglishText(story.sentences.map(s => s.source).join(' '))) {
        throw new Error('Ollama source text is not English.');
    }
    if (targetLanguage === 'English' && !isEnglishText(story.sentences.map(s => s.target).join(' '))) {
        throw new Error('Ollama translation is not English.');
    }
    return story;
}

async function generateStory(level, topic, sourceLanguage = 'English', targetLanguage = 'Turkish') {
    const prompt = `You are a language tutor. Write a coherent story of 12 to 15 complete
sentences in ${sourceLanguage}, at CEFR level ${level}, about: ${JSON.stringify(topic)}.
IMPORTANT: The source field of EVERY sentence must be written in ${sourceLanguage}.
The topic can be in another language. Translate its meaning mentally into
${sourceLanguage} before writing. Never copy the translation into source.
Use one complete sentence per sentences array entry. Translate naturally into
${targetLanguage}, preserving the speaker, tense, names and meaning. Use idiomatic
grammar and natural word order. For Turkish, use natural possessive forms and
correct subject and object pronouns. Do not translate word by word. Reread each
pair and correct awkward phrasing or changes in meaning. Give the story a beginning,
development and ending with specific events and motivations. Use vocabulary
and sentence complexity suitable for the level. Translate each sentence into ${targetLanguage}.
Create exactly five different comprehension questions in ${targetLanguage}.
Ask about one explicit detail, event order, a character's reason, a supported
inference, and the main idea. Each question must be answerable from the story.
Avoid vague questions, repeated questions and unrelated trivia. Give four
plausible, distinct options with exactly one correct answer, correctIndex 0-3.
Use specific alternatives of the same grammatical type. Never use filler such
as 'I don't know', 'none of the above', 'bilmiyorum' or 'hepsi'. Check each answer
against an explicit story detail or a supported inference. Avoid questions
about unnamed characters or details absent from the story.
Vary the correct answer position across questions.
Also provide a short summary and three useful learning points in ${targetLanguage}.
Learning points should explain key facts or useful expressions in context.
Return only JSON with this shape:
{"title":"...","sentences":[{"source":"...","target":"..."}],
"quiz":[{"question":"...","options":["...","...","...","..."],"correctIndex":0}],
"info":{"summary":"...","keyPoints":["...","...","..."]}}`;
    const baseUrl = (process.env.OLLAMA_BASE_URL || 'http://localhost:11434').replace(/\/$/, '');
    let validationError;
    for (let attempt = 0; attempt < 2; attempt++) {
        const response = await fetch(`${baseUrl}/api/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: process.env.OLLAMA_MODEL || 'llama3.1:latest',
                prompt: prompt + (attempt ? `\nPrevious output failed validation: ${validationError.message} Rewrite the complete JSON, checking this condition and all original requirements.` : ''),
                format: storySchema,
                stream: false,
                options: { temperature: 0.3 }
            }),
            signal: AbortSignal.timeout(Number(process.env.OLLAMA_TIMEOUT_MS) || 240000)
        });
        if (!response.ok) throw new Error(`Ollama returned HTTP ${response.status}.`);
        const result = await response.json();
        try {
            return validateStory(JSON.parse(result.response), sourceLanguage, targetLanguage);
        } catch (error) {
            validationError = error;
            console.warn(`Ollama output validation failed (attempt ${attempt + 1}).`);
        }
    }
    throw validationError;
}

module.exports = { generateStory, validateStory, isEnglishText };

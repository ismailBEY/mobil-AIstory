const assert = require('node:assert/strict');
const Module = require('node:module');
const { test } = require('node:test');

function loadService(outputs) {
    const prompts = [];
    let modelOptions;
    class FakeGoogleGenerativeAI {
        constructor(apiKey) {
            assert.equal(apiKey, 'gemini-unit-test-key');
        }
        getGenerativeModel(options) {
            modelOptions = options;
            return {
                generateContent: async (prompt) => {
                    prompts.push(prompt);
                    const output = outputs.shift();
                    if (output instanceof Error) throw output;
                    return { response: Promise.resolve({ text: () => JSON.stringify(output) }) };
                },
            };
        }
    }

    const modulePath = require.resolve('./storyService');
    delete require.cache[modulePath];
    const originalLoad = Module._load;
    Module._load = function (request, parent, isMain) {
        if (request === '@google/generative-ai') return { GoogleGenerativeAI: FakeGoogleGenerativeAI };
        return originalLoad.call(this, request, parent, isMain);
    };
    try {
        return { service: require('./storyService'), prompts, get modelOptions() { return modelOptions; } };
    } finally {
        Module._load = originalLoad;
    }
}

function validStory() {
    return {
        title: 'A Clear Path',
        sentences: Array.from({ length: 12 }, (_, index) => ({
            source: `The young traveler walks to a new place ${index + 1}.`,
            target: `Genç gezgin ${index + 1}. yeni bir yere yürür.`,
        })),
        quiz: Array.from({ length: 5 }, (_, index) => ({
            question: `Where does the traveler go in part ${index + 1}?`,
            options: ['The park', 'The station', 'The school', 'The market'],
            correctIndex: index % 4,
        })),
        info: { summary: 'A traveler visits several places.', keyPoints: ['A traveler', 'Several places', 'A clear path'] },
    };
}

test('Gemini story output is validated against story and quiz requirements', async () => {
    const previousKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = 'gemini-unit-test-key';
    try {
        const loaded = loadService([validStory()]);
        const story = await loaded.service.generateStory('A1', 'A walk in town', 'English', 'Turkish');
        assert.equal(story.sentences.length, 12);
        assert.equal(story.quiz.length, 5);
        assert.equal(story.info.keyPoints.length, 3);
        assert.equal(loaded.modelOptions.model, 'gemini-flash-latest');
        assert.match(loaded.prompts[0], /12 to 15 complete sentences/);
        assert.match(loaded.prompts[0], /exactly five distinct comprehension questions/);
    } finally {
        if (previousKey === undefined) delete process.env.GEMINI_API_KEY;
        else process.env.GEMINI_API_KEY = previousKey;
    }
});

test('Gemini retries one invalid story and rejects output that still fails validation', async () => {
    const previousKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = 'gemini-unit-test-key';
    try {
        const invalid = validStory();
        invalid.quiz.pop();
        const loaded = loadService([invalid, validStory()]);
        const story = await loaded.service.generateStory('A1', 'A walk in town');
        assert.equal(story.quiz.length, 5);
        assert.equal(loaded.prompts.length, 2);
        assert.match(loaded.prompts[1], /failed validation/);

        const secondFailure = loadService([invalid, invalid]);
        await assert.rejects(secondFailure.service.generateStory('A1', 'A walk in town'));
        assert.equal(secondFailure.prompts.length, 2);
    } finally {
        if (previousKey === undefined) delete process.env.GEMINI_API_KEY;
        else process.env.GEMINI_API_KEY = previousKey;
    }
});

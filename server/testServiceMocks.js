const Module = require('node:module');
const path = require('node:path');

const originalLoad = Module._load;
const serverPath = path.join(__dirname, 'server.js');

const generatedStory = {
    title: 'A test story',
    sentences: Array.from({ length: 12 }, (_, index) => ({
        source: `The test character walks to place ${index + 1}.`,
        target: `Deneme karakteri ${index + 1}. yere yürür.`,
    })),
    quiz: Array.from({ length: 5 }, (_, index) => ({
        question: `Where does the character go in part ${index + 1}?`,
        options: ['To the park', 'To the station', 'To the school', 'To the shop'],
        correctIndex: 0,
    })),
    info: { summary: 'A deterministic test story.', keyPoints: ['Walking', 'Places', 'Practice'] },
};

Module._load = function (request, parent, isMain) {
    if (parent?.filename === serverPath && request === './ollamaStoryService') {
        return {
            generateStory: async (_level, topic) => {
                if (topic === 'Mock provider failure') throw new Error('Mock story provider failure');
                return generatedStory;
            },
        };
    }
    if (parent?.filename === serverPath && request === './storyService') {
        return {
            generateStory: async (_level, topic) => {
                if (topic === 'Mock provider failure') throw new Error('Mock Gemini story provider failure');
                return generatedStory;
            },
            generateChatResponse: async (_history, text) => {
                if (text === 'Mock provider failure') throw new Error('Mock chat provider failure');
                return `Mock tutor response: ${text}`;
            },
            translateText: async (text, targetLanguage) => {
                if (text === 'Mock provider failure') throw new Error('Mock translation provider failure');
                return `Mock ${targetLanguage} translation: ${text}`;
            },
        };
    }
    return originalLoad.call(this, request, parent, isMain);
};

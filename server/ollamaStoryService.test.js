const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validateStory, isEnglishText } = require('./ollamaStoryService');

function sample() {
    return {
        title: 'A cat',
        sentences: Array.from({ length: 12 }, (_, i) => ({
            source: `The cat sleeps at hour ${i}.`, target: `Kedi ${i}. saatte uyur.`
        })),
        quiz: Array.from({ length: 5 }, (_, i) => ({
            question: `Soru ${i + 1}?`,
            options: ['A', 'B', 'C', 'D'],
            correctIndex: 0
        })),
        info: { summary: 'Kedi uyur.', keyPoints: ['Kedi', 'Uyku', 'Yer'] }
    };
}

test('accepts five questions and learning information', () => {
    assert.equal(validateStory(sample()).quiz.length, 5);
});

test('detects Turkish source text even when labeled English', () => {
    assert.equal(isEnglishText('The cat was in the house. She went to the door.'), true);
    assert.equal(isEnglishText('Bir araba vardı. Arabanın rengi maviydi. Ben ona teşekkür ettim.'), false);
    const story = sample();
    story.sentences = story.sentences.map(() => ({ source: 'Bir kedi vardı.', target: 'Kedi uyudu.' }));
    assert.throws(() => validateStory(story, 'English', 'Turkish'), /not English/);
});
test('rejects missing questions, invalid answers and incomplete information', () => {
    const short = sample();
    short.quiz.pop();
    assert.throws(() => validateStory(short));
    const invalid = sample();
    invalid.quiz[0].correctIndex = 4;
    assert.throws(() => validateStory(invalid));
    const noInfo = sample();
    noInfo.info.keyPoints = [];
    assert.throws(() => validateStory(noInfo));
    const tooShort = sample();
    tooShort.sentences.pop();
    assert.throws(() => validateStory(tooShort));
    const duplicate = sample();
    duplicate.quiz[1].question = duplicate.quiz[0].question;
    assert.throws(() => validateStory(duplicate));
});

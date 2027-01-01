const assert = require('node:assert/strict');
const { test } = require('node:test');
const { calculateQuizScore } = require('./quizScoring');

for (const [correct, expectedPercent, expectedXp] of [
    [0, 0, 0], [1, 20, 4], [2, 40, 8],
    [3, 60, 12], [4, 80, 16], [5, 100, 20],
]) {
    test(`five-question quiz with ${correct} correct answers`, () => {
        assert.deepEqual(calculateQuizScore(correct, 5), {
            score: correct, total: 5, percent: expectedPercent, xpEarned: expectedXp,
        });
    });
}

test('rounds percentages for other quiz lengths', () => {
    assert.deepEqual(calculateQuizScore(2, 3), {
        score: 2, total: 3, percent: 67, xpEarned: 13,
    });
});

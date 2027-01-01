// Calculate the displayed result and XP from a completed quiz.
function calculateQuizScore(correctCount, total) {
    const percent = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const xpEarned = total > 0 && correctCount > 0
        ? Math.max(1, Math.round((correctCount / total) * 20))
        : 0;
    return { score: correctCount, total, percent, xpEarned };
}

module.exports = { calculateQuizScore };

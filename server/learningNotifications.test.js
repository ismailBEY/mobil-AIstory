const { test } = require('node:test');
const assert = require('node:assert/strict');
const sqlite3 = require('sqlite3');
const { createLearningNotification } = require('./learningNotifications');

test('learning notifications respect preferences and do not repeat events', async () => {
    const db = new sqlite3.Database(':memory:');
    const run = (sql, params = []) => new Promise((resolve, reject) => {
        db.run(sql, params, function (error) {
            if (error) return reject(error);
            resolve({ changes: this.changes });
        });
    });
    const all = (sql) => new Promise((resolve, reject) => {
        db.all(sql, (error, rows) => error ? reject(error) : resolve(rows));
    });
    try {
        await run('CREATE TABLE user_settings (user_id INTEGER, notifications_enabled INTEGER)');
        await run('CREATE TABLE notifications (user_id INTEGER, type TEXT, payload_json TEXT)');
        await run('INSERT INTO user_settings VALUES (1, 0), (2, 1)');
        await createLearningNotification(run, 1, 'story_generated', { storyId: 10 }, 'storyId');
        assert.equal((await all('SELECT * FROM notifications')).length, 0);
        await createLearningNotification(run, 2, 'story_generated', { storyId: 10 }, 'storyId');
        await createLearningNotification(run, 2, 'story_generated', { storyId: 10 }, 'storyId');
        await createLearningNotification(run, 2, 'quiz_completed', { attemptId: 20 }, 'attemptId');
        const rows = await all('SELECT * FROM notifications');
        assert.equal(rows.length, 2);
        assert.deepEqual(rows.map(row => row.type), ['story_generated', 'quiz_completed']);
    } finally {
        await new Promise((resolve, reject) => db.close(error => error ? reject(error) : resolve()));
    }
});

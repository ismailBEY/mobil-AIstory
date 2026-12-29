// Run explicitly inside the API container with a story id. Keeps the original
// Turkish sentences as translations and preserves the existing quiz and progress.
const sqlite3 = require('sqlite3');
const { isEnglishText } = require('./ollamaStoryService');

async function main() {
    const id = Number(process.argv[2]);
    if (!Number.isInteger(id) || id <= 0) throw new Error('Provide a story id.');
    const db = new sqlite3.Database(process.env.DB_PATH || './stories.db');
    const get = (sql, args) => new Promise((resolve, reject) =>
        db.get(sql, args, (e, row) => e ? reject(e) : resolve(row)));
    const run = (sql, args) => new Promise((resolve, reject) =>
        db.run(sql, args, function (e) { e ? reject(e) : resolve(this.changes); }));
    try {
        const row = await get('SELECT * FROM stories WHERE id = ?', [id]);
        if (!row || row.source_language !== 'English' || row.target_language !== 'Turkish')
            throw new Error('Expected an English to Turkish story.');
        if (isEnglishText(row.source_text)) throw new Error('Source already appears English.');
        const content = JSON.parse(row.structured_content);
        if (!Array.isArray(content.sentences) || !content.sentences.length)
            throw new Error('Missing sentence pairs.');
        const original = content.sentences.map(s => s.source);
        const base = (process.env.OLLAMA_BASE_URL || 'http://localhost:11434').replace(/\/$/, '');
        const response = await fetch(`${base}/api/generate`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: process.env.OLLAMA_MODEL || 'llama3.1:latest', stream: false,
                format: { type: 'object', properties: { sentences: {
                    type: 'array', minItems: original.length, maxItems: original.length,
                    items: { type: 'string' }
                } }, required: ['sentences'] },
                prompt: 'Translate each Turkish sentence into natural English. Preserve order and meaning. ' +
                    'Return JSON with a sentences array, one English translation per input. Input: ' +
                    JSON.stringify(original),
                options: { temperature: 0.1 }
            }),
            signal: AbortSignal.timeout(240000)
        });
        if (!response.ok) throw new Error(`Ollama HTTP ${response.status}`);
        const result = JSON.parse((await response.json()).response).sentences;
        if (!Array.isArray(result) || result.length !== original.length ||
            result.some(s => typeof s !== 'string' || !s.trim()) || !isEnglishText(result.join(' ')))
            throw new Error('Invalid English translation.');
        content.sentences = original.map((s, i) => ({ source: result[i], target: s }));
        const source = result.join(' ');
        const target = original.join(' ');
        await run('BEGIN IMMEDIATE', []);
        try {
            await run('UPDATE stories SET source_text = ?, translated_text = ?, structured_content = ? WHERE id = ?',
                [source, target, JSON.stringify(content), id]);
            await run('UPDATE story_translations SET body = ? WHERE story_id = ? AND language_code = ?',
                [source, id, 'English']);
            await run('UPDATE story_translations SET body = ? WHERE story_id = ? AND language_code = ?',
                [target, id, 'Turkish']);
            await run('COMMIT', []);
        } catch (e) { await run('ROLLBACK', []); throw e; }
        console.log(`Repaired story ${id}, ${result.length} sentences.`);
    } finally { db.close(); }
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });

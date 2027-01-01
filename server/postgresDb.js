const { Pool, types } = require('pg');

types.setTypeParser(20, (value) => Number(value));
types.setTypeParser(1082, (value) => value);

if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required when DB_DRIVER=postgres.');
}

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.PG_SSL === 'disable'
        ? false
        : { rejectUnauthorized: process.env.PG_SSL_REJECT_UNAUTHORIZED !== 'false' },
    max: Number.parseInt(process.env.PG_POOL_MAX || '5', 10),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
});

pool.on('error', (error) => console.error('Unexpected PostgreSQL pool error:', error.message));

const identityTables = new Set([
    'users', 'stories', 'messages', 'core_vocabulary', 'roles', 'permissions',
    'story_translations', 'comprehension_questions', 'question_options',
    'quiz_attempts', 'quiz_answers', 'reading_progress', 'story_shares',
    'story_comments', 'notifications', 'xp_transactions',
]);

function replacePlaceholders(sql) {
    let parameterIndex = 0;
    let quote = null;
    let output = '';

    for (let index = 0; index < sql.length; index += 1) {
        const character = sql[index];
        if (quote) {
            output += character;
            if (character === quote && sql[index + 1] === quote) {
                output += sql[index + 1];
                index += 1;
            } else if (character === quote) {
                quote = null;
            }
            continue;
        }
        if (character === "'" || character === '"') {
            quote = character;
            output += character;
        } else if (character === '?') {
            parameterIndex += 1;
            output += `$${parameterIndex}`;
        } else {
            output += character;
        }
    }

    return output;
}

function normalizeSql(input) {
    let sql = input.trim().replace(/;\s*$/, '');
    if (/^BEGIN\s+IMMEDIATE$/i.test(sql)) sql = 'BEGIN';

    let ignoreConflicts = false;
    if (/^INSERT\s+OR\s+IGNORE\s+INTO\s+/i.test(sql)) {
        sql = sql.replace(/^INSERT\s+OR\s+IGNORE\s+INTO\s+/i, 'INSERT INTO ');
        ignoreConflicts = true;
    }

    if (/^INSERT\s+OR\s+REPLACE\s+INTO\s+story_translations\s+/i.test(sql)) {
        sql = sql.replace(/^INSERT\s+OR\s+REPLACE\s+INTO\s+/i, 'INSERT INTO ');
        sql += ' ON CONFLICT (story_id, language_code) DO UPDATE SET title = EXCLUDED.title, body = EXCLUDED.body, version = EXCLUDED.version';
    } else if (ignoreConflicts) {
        sql += ' ON CONFLICT DO NOTHING';
    }

    const insertMatch = sql.match(/^INSERT\s+INTO\s+(?:public\.)?([a-zA-Z_][a-zA-Z0-9_]*)\b/i);
    if (insertMatch && identityTables.has(insertMatch[1].toLowerCase()) && !/\bRETURNING\b/i.test(sql)) {
        sql += ' RETURNING id';
    }

    return replacePlaceholders(sql);
}

function queryWith(executor, sql, params = []) {
    return executor.query(normalizeSql(sql), params);
}

function callbackResult(promise, callback, mapResult) {
    if (typeof callback !== 'function') return promise.then(mapResult);
    promise.then(
        (result) => callback(null, mapResult(result.rows)),
        (error) => callback(error),
    );
    return undefined;
}

function makeConnection(executor) {
    return {
        run(sql, params, callback) {
            if (typeof params === 'function') {
                callback = params;
                params = [];
            }
            const promise = queryWith(executor, sql, params || []).then((result) => ({
                lastID: Number(result.rows[0]?.id || 0),
                changes: result.rowCount || 0,
            }));
            if (typeof callback !== 'function') return promise;
            promise.then(
                (result) => callback.call(result, null),
                (error) => callback(error),
            );
            return undefined;
        },
        get(sql, params, callback) {
            if (typeof params === 'function') {
                callback = params;
                params = [];
            }
            return callbackResult(
                queryWith(executor, sql, params || []).then((result) => ({ rows: [result.rows[0]] })),
                callback,
                (rows) => rows[0],
            );
        },
        all(sql, params, callback) {
            if (typeof params === 'function') {
                callback = params;
                params = [];
            }
            return callbackResult(queryWith(executor, sql, params || []), callback, (rows) => rows);
        },
    };
}

const db = makeConnection(pool);
db.dialect = 'postgres';

db.transaction = async (work) => {
    const client = await pool.connect();
    const transaction = makeConnection(client);
    try {
        await client.query('BEGIN');
        const result = await work(transaction);
        await client.query('COMMIT');
        return result;
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

db.close = () => pool.end();
db.ready = pool.query(`
    select 1
    from public.schema_migrations
    where version = 1 and name = 'core_story_learning_and_rbac'
`).then((result) => {
    if (!result.rowCount) {
        throw new Error('Supabase schema migration is missing. Run the initial SQL migration first.');
    }
});

module.exports = db;

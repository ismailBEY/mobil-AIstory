require('dotenv').config();

const crypto = require('node:crypto');
const fs = require('node:fs');
const sqlite3 = require('sqlite3').verbose();
const { Client } = require('pg');

const cliArguments = process.argv.slice(2);
const sourcePath = cliArguments.find((argument) => !argument.startsWith('--')) || process.env.SQLITE_SOURCE_PATH;
const applyChanges = cliArguments.includes('--apply');
const sourceTables = [
    'users', 'roles', 'permissions', 'role_permissions', 'user_roles', 'user_settings',
    'messages', 'user_vocabulary', 'core_vocabulary', 'stories', 'story_translations',
    'comprehension_questions', 'question_options', 'quiz_attempts', 'quiz_answers',
    'reading_progress', 'bookmarks', 'story_shares', 'story_comments', 'notifications',
    'xp_transactions',
];

if (!sourcePath) throw new Error('Pass the SQLite backup path as the first argument.');
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL must point to the target PostgreSQL database.');
if (!fs.existsSync(sourcePath)) throw new Error(`SQLite source file does not exist: ${sourcePath}`);

const sourceHash = crypto.createHash('sha256').update(fs.readFileSync(sourcePath)).digest('hex');
const importMarker = `legacy_sqlite_import:${sourceHash}`;
const sqlite = new sqlite3.Database(sourcePath, sqlite3.OPEN_READONLY);
const sqliteAll = (sql, params = []) => new Promise((resolve, reject) => {
    sqlite.all(sql, params, (error, rows) => error ? reject(error) : resolve(rows));
});
const closeSqlite = () => new Promise((resolve, reject) => sqlite.close((error) => error ? reject(error) : resolve()));

const pg = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.PG_SSL === 'disable'
        ? false
        : { rejectUnauthorized: process.env.PG_SSL_REJECT_UNAUTHORIZED !== 'false' },
});

function quoteIdentifier(identifier) {
    return `"${identifier.replaceAll('"', '""')}"`;
}

async function insertReturningId(table, columns, values) {
    const columnSql = columns.map(quoteIdentifier).join(', ');
    const parameters = values.map((_, index) => `$${index + 1}`).join(', ');
    const result = await pg.query(
        `INSERT INTO public.${quoteIdentifier(table)} (${columnSql}) VALUES (${parameters}) RETURNING id`,
        values,
    );
    return result.rows[0].id;
}

async function insertRow(table, columns, values, conflictSql = '') {
    const columnSql = columns.map(quoteIdentifier).join(', ');
    const parameters = values.map((_, index) => `$${index + 1}`).join(', ');
    await pg.query(
        `INSERT INTO public.${quoteIdentifier(table)} (${columnSql}) VALUES (${parameters}) ${conflictSql}`,
        values,
    );
}

function requiredMappedId(mapping, oldId, description) {
    if (oldId === null || oldId === undefined) return null;
    const mapped = mapping.get(Number(oldId));
    if (mapped === undefined) throw new Error(`Missing imported ID mapping for ${description} ${oldId}.`);
    return mapped;
}

async function run() {
    const localTables = await sqliteAll("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'");
    const existingTables = new Set(localTables.map((row) => row.name));
    const missingTables = sourceTables.filter((table) => !existingTables.has(table));
    if (missingTables.length) throw new Error(`SQLite database is missing expected tables: ${missingTables.join(', ')}`);

    const source = {};
    const counts = {};
    for (const table of sourceTables) {
        source[table] = await sqliteAll(`SELECT * FROM ${quoteIdentifier(table)} ORDER BY rowid`);
        counts[table] = source[table].length;
    }
    const plainPasswords = source.users.filter((user) => user.id > 0 && !/^\$2[aby]\$/.test(user.password || ''));
    if (plainPasswords.length) throw new Error(`Found ${plainPasswords.length} non-bcrypt account password(s); migration stopped.`);

    await pg.connect();
    await pg.query('BEGIN');
    try {
        const previous = await pg.query('SELECT version FROM public.schema_migrations WHERE name = $1', [importMarker]);
        if (previous.rowCount) {
            await pg.query('ROLLBACK');
            console.log('This exact SQLite backup was already imported; no rows were changed.');
            return;
        }
        if (!applyChanges) {
            const targetUsers = (await pg.query('SELECT username, email FROM public.users')).rows;
            const matches = source.users.filter((user) => user.id > 0 && targetUsers.some((target) =>
                (user.username && target.username && user.username.toLowerCase() === target.username.toLowerCase()) ||
                (user.email && target.email && user.email.toLowerCase() === target.email.toLowerCase()))).length;
            await pg.query('ROLLBACK');
            console.log('DRY RUN — no PostgreSQL rows were changed.');
            console.log('Source rows:', JSON.stringify(counts));
            console.log(`Old user accounts: ${source.users.filter((user) => user.id > 0).length}; matching Supabase accounts: ${matches}; stories: ${source.stories.length}.`);
            console.log(`Backup fingerprint: ${sourceHash.slice(0, 16)}. Pass --apply only after reviewing this summary.`);
            return;
        }

        const targetRoles = await pg.query('SELECT id, code FROM public.roles');
        const roleIds = new Map(targetRoles.rows.map((role) => [role.code, role.id]));
        for (const role of source.roles) {
            if (!roleIds.has(role.code)) {
                const result = await pg.query(
                    'INSERT INTO public.roles (code, name, description) VALUES ($1, $2, $3) RETURNING id',
                    [role.code, role.name, role.description],
                );
                roleIds.set(role.code, result.rows[0].id);
            }
        }

        const targetPermissions = await pg.query('SELECT id, code FROM public.permissions');
        const permissionIds = new Map(targetPermissions.rows.map((permission) => [permission.code, permission.id]));
        for (const permission of source.permissions) {
            if (!permissionIds.has(permission.code)) {
                const result = await pg.query(
                    'INSERT INTO public.permissions (code, description) VALUES ($1, $2) RETURNING id',
                    [permission.code, permission.description],
                );
                permissionIds.set(permission.code, result.rows[0].id);
            }
        }

        const userIds = new Map();
        const targetUsers = await pg.query('SELECT id, username, email FROM public.users');
        const targetByUsername = new Map(targetUsers.rows.filter((user) => user.username)
            .map((user) => [user.username.trim().toLowerCase(), user]));
        const targetByEmail = new Map(targetUsers.rows.filter((user) => user.email)
            .map((user) => [user.email.trim().toLowerCase(), user]));
        for (const user of source.users) {
            const byUsername = targetByUsername.get(String(user.username || '').trim().toLowerCase());
            const byEmail = user.email ? targetByEmail.get(String(user.email).trim().toLowerCase()) : null;
            if (byUsername && byEmail && byUsername.id !== byEmail.id) {
                throw new Error(`SQLite user ${user.id} username/email resolve to different PostgreSQL accounts.`);
            }
            const existing = byUsername || byEmail || (Number(user.id) === 0 ? targetUsers.rows.find((item) => Number(item.id) === 0) : null);
            if (existing) {
                if (byUsername && user.email && existing.email && existing.email.toLowerCase() !== user.email.toLowerCase()) {
                    throw new Error(`SQLite user ${user.id} matches an account by username but has a different email.`);
                }
                userIds.set(Number(user.id), Number(existing.id));
                continue;
            }
            const importedId = await insertReturningId('users', [
                'username', 'password', 'email', 'preferred_level', 'native_language', 'avatar',
                'xp', 'level', 'streak', 'last_activity_date', 'mastery_level', 'created_at',
            ], [
                user.username, user.password, user.email, user.preferred_level, user.native_language,
                user.avatar, user.xp ?? 0, user.level ?? 1, user.streak ?? 0,
                user.last_activity_date, user.mastery_level ?? 1, user.created_at,
            ]);
            userIds.set(Number(user.id), Number(importedId));
            targetByUsername.set(String(user.username || '').trim().toLowerCase(), { id: importedId, email: user.email });
            if (user.email) targetByEmail.set(String(user.email).trim().toLowerCase(), { id: importedId, username: user.username });
        }

        const permissionIdsByOldId = new Map(source.permissions.map((permission) => [
            Number(permission.id), permissionIds.get(permission.code),
        ]));
        const roleIdsByOldId = new Map(source.roles.map((role) => [Number(role.id), roleIds.get(role.code)]));
        for (const relation of source.role_permissions) {
            await insertRow('role_permissions', ['role_id', 'permission_id'], [
                requiredMappedId(roleIdsByOldId, relation.role_id, 'role'),
                requiredMappedId(permissionIdsByOldId, relation.permission_id, 'permission'),
            ], 'ON CONFLICT (role_id, permission_id) DO NOTHING');
        }
        for (const relation of source.user_roles) {
            await insertRow('user_roles', ['user_id', 'role_id', 'assigned_by', 'assigned_at'], [
                requiredMappedId(userIds, relation.user_id, 'user'),
                requiredMappedId(roleIdsByOldId, relation.role_id, 'role'),
                relation.assigned_by === null ? null : requiredMappedId(userIds, relation.assigned_by, 'assigning user'),
                relation.assigned_at,
            ], 'ON CONFLICT (user_id, role_id) DO NOTHING');
        }
        for (const settings of source.user_settings) {
            await insertRow('user_settings', [
                'user_id', 'preferred_level', 'native_language', 'notifications_enabled', 'theme', 'updated_at',
            ], [
                requiredMappedId(userIds, settings.user_id, 'user'), settings.preferred_level,
                settings.native_language, settings.notifications_enabled, settings.theme, settings.updated_at,
            ], 'ON CONFLICT (user_id) DO NOTHING');
        }

        const messageIds = new Map();
        for (const message of source.messages) {
            const id = await insertReturningId('messages', ['sender_id', 'receiver_id', 'text', 'timestamp'], [
                message.sender_id === null ? null : requiredMappedId(userIds, message.sender_id, 'message sender'),
                message.receiver_id === null ? null : requiredMappedId(userIds, message.receiver_id, 'message receiver'),
                message.text, message.timestamp,
            ]);
            messageIds.set(Number(message.id), Number(id));
        }
        const vocabularyIds = new Map();
        for (const word of source.core_vocabulary) {
            const id = await insertReturningId('core_vocabulary', ['level', 'word', 'translation', 'type', 'category', 'created_at'], [
                word.level, word.word, word.translation, word.type, word.category, word.created_at,
            ]);
            vocabularyIds.set(Number(word.id), Number(id));
        }

        const storyIds = new Map();
        for (const story of source.stories) {
            const id = await insertReturningId('stories', [
                'user_id', 'level', 'topic', 'source_language', 'target_language', 'source_text',
                'translated_text', 'structured_content', 'is_shared', 'cover_image', 'created_at',
            ], [
                story.user_id === null ? null : requiredMappedId(userIds, story.user_id, 'story owner'),
                story.level, story.topic, story.source_language, story.target_language,
                story.source_text, story.translated_text, story.structured_content,
                story.is_shared ?? 0, story.cover_image, story.created_at,
            ]);
            storyIds.set(Number(story.id), Number(id));
        }
        for (const translation of source.story_translations) {
            await insertRow('story_translations', [
                'story_id', 'language_code', 'title', 'body', 'version', 'created_at',
            ], [
                requiredMappedId(storyIds, translation.story_id, 'translated story'), translation.language_code,
                translation.title, translation.body, translation.version ?? 1, translation.created_at,
            ], 'ON CONFLICT (story_id, language_code) DO NOTHING');
        }

        const questionIds = new Map();
        for (const question of source.comprehension_questions) {
            const id = await insertReturningId('comprehension_questions', [
                'story_id', 'language_code', 'prompt', 'order_no',
            ], [
                requiredMappedId(storyIds, question.story_id, 'question story'), question.language_code,
                question.prompt, question.order_no,
            ]);
            questionIds.set(Number(question.id), Number(id));
        }
        const optionIds = new Map();
        for (const option of source.question_options) {
            const id = await insertReturningId('question_options', [
                'question_id', 'label', 'is_correct', 'order_no',
            ], [
                requiredMappedId(questionIds, option.question_id, 'option question'),
                option.label, option.is_correct, option.order_no,
            ]);
            optionIds.set(Number(option.id), Number(id));
        }

        const attemptIds = new Map();
        for (const attempt of source.quiz_attempts) {
            const id = await insertReturningId('quiz_attempts', [
                'user_id', 'story_id', 'score', 'total_questions', 'started_at', 'completed_at',
            ], [
                requiredMappedId(userIds, attempt.user_id, 'quiz user'),
                requiredMappedId(storyIds, attempt.story_id, 'quiz story'),
                attempt.score, attempt.total_questions, attempt.started_at, attempt.completed_at,
            ]);
            attemptIds.set(Number(attempt.id), Number(id));
        }
        for (const answer of source.quiz_answers) {
            await insertReturningId('quiz_answers', [
                'attempt_id', 'question_id', 'option_id', 'answer_text', 'is_correct',
            ], [
                requiredMappedId(attemptIds, answer.attempt_id, 'quiz attempt'),
                requiredMappedId(questionIds, answer.question_id, 'quiz question'),
                answer.option_id === null ? null : requiredMappedId(optionIds, answer.option_id, 'quiz option'),
                answer.answer_text, answer.is_correct,
            ]);
        }
        for (const progress of source.reading_progress) {
            await insertRow('reading_progress', [
                'user_id', 'story_id', 'last_position', 'completed_at', 'updated_at',
            ], [
                requiredMappedId(userIds, progress.user_id, 'progress user'),
                requiredMappedId(storyIds, progress.story_id, 'progress story'),
                progress.last_position, progress.completed_at, progress.updated_at,
            ], 'ON CONFLICT (user_id, story_id) DO NOTHING');
        }
        for (const bookmark of source.bookmarks) {
            await insertRow('bookmarks', ['user_id', 'story_id', 'created_at'], [
                requiredMappedId(userIds, bookmark.user_id, 'bookmark user'),
                requiredMappedId(storyIds, bookmark.story_id, 'bookmark story'), bookmark.created_at,
            ], 'ON CONFLICT (user_id, story_id) DO NOTHING');
        }
        for (const share of source.story_shares) {
            await insertReturningId('story_shares', ['story_id', 'shared_by', 'visibility', 'shared_at'], [
                requiredMappedId(storyIds, share.story_id, 'shared story'),
                requiredMappedId(userIds, share.shared_by, 'sharing user'), share.visibility, share.shared_at,
            ]);
        }
        const commentIds = new Map();
        for (const comment of source.story_comments) {
            const id = await insertReturningId('story_comments', [
                'story_id', 'user_id', 'body', 'status', 'created_at',
            ], [
                requiredMappedId(storyIds, comment.story_id, 'comment story'),
                requiredMappedId(userIds, comment.user_id, 'comment user'), comment.body,
                comment.status, comment.created_at,
            ]);
            commentIds.set(Number(comment.id), Number(id));
        }
        for (const notification of source.notifications) {
            let payload = notification.payload_json;
            if (typeof payload === 'string' && payload.length) {
                const parsed = JSON.parse(payload);
                if (notification.type === 'story_generated' && parsed.storyId !== undefined) {
                    parsed.storyId = requiredMappedId(storyIds, parsed.storyId, 'notification story');
                }
                if (notification.type === 'quiz_completed' && parsed.attemptId !== undefined) {
                    parsed.attemptId = requiredMappedId(attemptIds, parsed.attemptId, 'notification quiz attempt');
                }
                payload = JSON.stringify(parsed);
            }
            await insertReturningId('notifications', ['user_id', 'type', 'payload_json', 'read_at', 'created_at'], [
                requiredMappedId(userIds, notification.user_id, 'notification user'), notification.type,
                payload, notification.read_at, notification.created_at,
            ]);
        }
        for (const transaction of source.xp_transactions) {
            let sourceId = transaction.source_id;
            if (sourceId !== null && transaction.source_type === 'story_generated') {
                sourceId = requiredMappedId(storyIds, sourceId, 'XP story source');
            } else if (sourceId !== null && transaction.source_type === 'quiz_completed') {
                sourceId = requiredMappedId(attemptIds, sourceId, 'XP quiz source');
            }
            await insertReturningId('xp_transactions', ['user_id', 'source_type', 'source_id', 'amount', 'created_at'], [
                requiredMappedId(userIds, transaction.user_id, 'XP user'), transaction.source_type,
                sourceId, transaction.amount, transaction.created_at,
            ]);
        }
        for (const word of source.user_vocabulary) {
            await insertReturningId('user_vocabulary', [
                'user_id', 'word', 'translation', 'example', 'level', 'status', 'last_reviewed',
                'next_review_date', 'review_interval', 'easiness_factor', 'created_at',
            ], [
                requiredMappedId(userIds, word.user_id, 'vocabulary user'), word.word, word.translation,
                word.example, word.level, word.status, word.last_reviewed, word.next_review_date,
                word.review_interval, word.easiness_factor, word.created_at,
            ]);
        }

        const nextVersion = (await pg.query('SELECT coalesce(max(version), 0) + 1 AS version FROM public.schema_migrations')).rows[0].version;
        await pg.query('INSERT INTO public.schema_migrations (version, name) VALUES ($1, $2)', [nextVersion, importMarker]);
        await pg.query('COMMIT');
        console.log('Import completed. Source rows:', JSON.stringify(counts));
        console.log(`Mapped users: ${userIds.size}; mapped stories: ${storyIds.size}; backup fingerprint: ${sourceHash.slice(0, 16)}.`);
    } catch (error) {
        await pg.query('ROLLBACK');
        throw error;
    }
}

run()
    .then(async () => {
        await pg.end();
        await closeSqlite();
    })
    .catch(async (error) => {
        console.error('SQLite import failed:', error.code || 'no-code', error.message);
        await pg.end().catch(() => {});
        await closeSqlite().catch(() => {});
        process.exitCode = 1;
    });

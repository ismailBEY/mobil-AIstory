const assert = require('node:assert/strict');
const { spawn, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const sqlite3 = require('sqlite3').verbose();

const serverDirectory = __dirname;
const testDatabaseDriver = process.env.SERVER_TEST_DB_DRIVER || 'sqlite';
const testDatabaseUrl = process.env.SERVER_TEST_DATABASE_URL || '';

async function findPort() {
    const server = net.createServer();
    await new Promise((resolve, reject) => server.listen(0, '127.0.0.1', (error) => error ? reject(error) : resolve()));
    const port = server.address().port;
    await new Promise((resolve) => server.close(resolve));
    return port;
}

async function waitForHealth(url, child) {
    const deadline = Date.now() + 12000;
    while (Date.now() < deadline) {
        if (child.exitCode !== null) throw new Error('Test server exited before it became healthy.');
        try {
            const response = await fetch(`${url}/api/health`);
            if (response.ok) return;
        } catch (_) { /* Wait for the local test server to finish startup. */ }
        await new Promise((resolve) => setTimeout(resolve, 100));
    }
    throw new Error('Test server did not become healthy in time.');
}

async function createLegacyDatabase(databasePath, user) {
    const db = new sqlite3.Database(databasePath);
    await new Promise((resolve, reject) => db.exec(`
        CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            email TEXT UNIQUE,
            preferred_level TEXT,
            native_language TEXT,
            xp INTEGER DEFAULT 0,
            level INTEGER DEFAULT 1,
            streak INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    `, (error) => error ? reject(error) : resolve()));
    await new Promise((resolve, reject) => db.run(
        'INSERT INTO users (username, password, email, preferred_level, native_language, xp) VALUES (?, ?, ?, ?, ?, ?)',
        [user.username, user.password, user.email, 'A2', 'Turkish', 25],
        (error) => error ? reject(error) : resolve(),
    ));
    await new Promise((resolve, reject) => db.close((error) => error ? reject(error) : resolve()));
}

async function seedStoryForUser(databasePath, userId) {
    if (testDatabaseDriver === 'postgres') {
        if (!testDatabaseUrl) throw new Error('SERVER_TEST_DATABASE_URL is required for PostgreSQL API tests.');
        const { Client } = require('pg');
        const client = new Client({
            connectionString: testDatabaseUrl,
            ssl: process.env.PG_SSL === 'disable'
                ? false
                : { rejectUnauthorized: process.env.PG_SSL_REJECT_UNAUTHORIZED !== 'false' },
        });
        await client.connect();
        try {
            const storyId = (await client.query(`INSERT INTO stories
                (user_id, level, topic, source_language, target_language, source_text, translated_text, is_shared)
                VALUES ($1, 'A1', 'Test story', 'English', 'Turkish', 'A small test story.', 'Kısa bir test hikâyesi.', 0)
                RETURNING id`, [userId])).rows[0].id;
            const questionId = (await client.query(`INSERT INTO comprehension_questions
                (story_id, language_code, prompt, order_no) VALUES ($1, 'Turkish', 'Hikâyedeki metin nedir?', 0)
                RETURNING id`, [storyId])).rows[0].id;
            const correctOptionId = (await client.query(`INSERT INTO question_options
                (question_id, label, is_correct, order_no) VALUES ($1, 'A small test story.', 1, 0) RETURNING id`, [questionId])).rows[0].id;
            const otherOptionId = (await client.query(`INSERT INTO question_options
                (question_id, label, is_correct, order_no) VALUES ($1, 'Başka bir yanıt.', 0, 1) RETURNING id`, [questionId])).rows[0].id;
            return { storyId, questionId, correctOptionId, otherOptionId };
        } finally {
            await client.end();
        }
    }
    const db = new sqlite3.Database(databasePath);
    db.configure('busyTimeout', 10000);
    const run = (sql, params) => new Promise((resolve, reject) => db.run(sql, params, function (error) {
        if (error) return reject(error);
        resolve(this.lastID);
    }));
    try {
        const storyId = await run(`INSERT INTO stories
            (user_id, level, topic, source_language, target_language, source_text, translated_text, is_shared)
            VALUES (?, 'A1', 'Test story', 'English', 'Turkish', 'A small test story.', 'Kısa bir test hikâyesi.', 0)`, [userId]);
        const questionId = await run(`INSERT INTO comprehension_questions
            (story_id, language_code, prompt, order_no) VALUES (?, 'Turkish', 'Hikâyedeki metin nedir?', 0)`, [storyId]);
        const correctOptionId = await run(`INSERT INTO question_options
            (question_id, label, is_correct, order_no) VALUES (?, 'A small test story.', 1, 0)`, [questionId]);
        const otherOptionId = await run(`INSERT INTO question_options
            (question_id, label, is_correct, order_no) VALUES (?, 'Başka bir yanıt.', 0, 1)`, [questionId]);
        return { storyId, questionId, correctOptionId, otherOptionId };
    } finally {
        await new Promise((resolve, reject) => db.close((error) => error ? reject(error) : resolve()));
    }
}

test('auth, role authorization, and admin role assignment', async () => {
    if (testDatabaseDriver === 'postgres' && !testDatabaseUrl) {
        throw new Error('SERVER_TEST_DATABASE_URL is required for PostgreSQL API tests. Use a disposable test database.');
    }
    if (testDatabaseDriver === 'postgres' && /supabase\.(?:co|com)/i.test(testDatabaseUrl)) {
        throw new Error('PostgreSQL API tests must use a disposable test database, never the Supabase project database.');
    }
    const port = await findPort();
    const databasePath = path.join(os.tmpdir(), `english-stories-test-${process.pid}.sqlite`);
    for (const suffix of ['', '-shm', '-wal']) {
        try { fs.rmSync(databasePath + suffix, { force: true }); } catch (_) { /* No prior test artifact. */ }
    }

    let child;
    const base = `http://127.0.0.1:${port}/api`;
    const password = 'test-password-123';
    const learner = { username: `learner_${process.pid}`, email: `learner_${process.pid}@example.test`, password };
    const admin = { username: `admin_${process.pid}`, email: `admin_${process.pid}@example.test`, password };
    const legacyUser = { username: `legacy_${process.pid}`, email: `legacy_${process.pid}@example.test`, password: 'legacy-password-123' };

    try {
        if (testDatabaseDriver === 'sqlite') await createLegacyDatabase(databasePath, legacyUser);
        child = spawn(process.execPath, ['--require', path.join(serverDirectory, 'testServiceMocks.js'), 'server.js'], {
            cwd: serverDirectory,
            env: {
                ...process.env,
                DB_DRIVER: testDatabaseDriver,
                DATABASE_URL: testDatabaseDriver === 'postgres' ? testDatabaseUrl : '',
                PORT: String(port),
                DB_PATH: databasePath,
                JWT_SECRET: 'test-only-secret-not-for-production',
                NODE_ENV: 'test',
                STORY_PROVIDER: process.env.SERVER_TEST_STORY_PROVIDER || 'ollama',
            },
            stdio: 'ignore',
        });
        await waitForHealth(`http://127.0.0.1:${port}`, child);

        if (testDatabaseDriver === 'sqlite') {
            const legacyLogin = await fetch(`${base}/auth/login`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: legacyUser.username, password: legacyUser.password }),
            });
            assert.equal(legacyLogin.status, 200);
            assert.deepEqual((await legacyLogin.json()).user.roles, ['learner']);
        }

        const registerLearner = await fetch(`${base}/auth/register`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(learner),
        });
        assert.equal(registerLearner.status, 201);
        assert.deepEqual((await registerLearner.json()).roles, ['learner']);
        const duplicateEmail = await fetch(`${base}/auth/register`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: `other_${process.pid}`, email: learner.email.toUpperCase(), password }),
        });
        assert.equal(duplicateEmail.status, 400);
        const duplicateUsername = await fetch(`${base}/auth/register`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: learner.username.toUpperCase(), email: `other_${process.pid}@example.test`, password }),
        });
        assert.equal(duplicateUsername.status, 400);
        const emailCaseLogin = await fetch(`${base}/auth/login`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: learner.email.toUpperCase(), password }),
        });
        assert.equal(emailCaseLogin.status, 200);

        const learnerLogin = await fetch(`${base}/auth/login`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: learner.username, password }),
        });
        assert.equal(learnerLogin.status, 200);
        const learnerSession = await learnerLogin.json();
        const learnerHeaders = { Authorization: `Bearer ${learnerSession.token}` };

        assert.equal((await fetch(`${base}/auth/me`)).status, 401);
        const currentAccountResponse = await fetch(`${base}/auth/me`, { headers: learnerHeaders });
        assert.equal(currentAccountResponse.status, 200);
        const currentAccount = await currentAccountResponse.json();
        assert.equal(currentAccount.username, learner.username);
        assert.deepEqual(currentAccount.roles, ['learner']);
        assert.equal((await fetch(`${base}/auth/me`, {
            headers: { Authorization: 'Bearer invalid-test-token' },
        })).status, 401);

        const profileUpdate = await fetch(`${base}/user/profile`, {
            method: 'PATCH', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: `renamed_${process.pid}` }),
        });
        assert.equal(profileUpdate.status, 200);
        assert.equal((await (await fetch(`${base}/auth/me`, { headers: learnerHeaders })).json()).username, `renamed_${process.pid}`);

        const missingAvatar = await fetch(`${base}/user/profile-picture`, {
            method: 'PATCH', headers: { ...learnerHeaders, 'Content-Type': 'application/json' }, body: JSON.stringify({}),
        });
        assert.equal(missingAvatar.status, 400);
        const avatar = 'data:image/png;base64,dGVzdA==';
        const avatarUpdate = await fetch(`${base}/user/profile-picture`, {
            method: 'PATCH', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ avatar }),
        });
        assert.equal(avatarUpdate.status, 200);
        assert.equal((await (await fetch(`${base}/auth/me`, { headers: learnerHeaders })).json()).avatar, avatar);
        assert.equal((await fetch(`${base}/user/profile-picture`, { method: 'DELETE', headers: learnerHeaders })).status, 200);
        assert.equal((await (await fetch(`${base}/auth/me`, { headers: learnerHeaders })).json()).avatar, null);

        const missingPasswordFields = await fetch(`${base}/user/change-password`, {
            method: 'PATCH', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ currentPassword: password }),
        });
        assert.equal(missingPasswordFields.status, 400);
        const wrongCurrentPassword = await fetch(`${base}/user/change-password`, {
            method: 'PATCH', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ currentPassword: 'incorrect-password', newPassword: 'new-test-password' }),
        });
        assert.equal(wrongCurrentPassword.status, 400);
        const shortNewPassword = await fetch(`${base}/user/change-password`, {
            method: 'PATCH', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ currentPassword: password, newPassword: 'short' }),
        });
        assert.equal(shortNewPassword.status, 400);
        const changedPassword = await fetch(`${base}/user/change-password`, {
            method: 'PATCH', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ currentPassword: password, newPassword: 'new-test-password' }),
        });
        assert.equal(changedPassword.status, 200);
        assert.equal((await fetch(`${base}/auth/login`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: `renamed_${process.pid}`, password }),
        })).status, 400);
        assert.equal((await fetch(`${base}/auth/login`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: `renamed_${process.pid}`, password: 'new-test-password' }),
        })).status, 200);

        assert.equal((await fetch(`${base}/user/stats`, { headers: learnerHeaders })).status, 200);
        assert.equal((await fetch(`${base}/admin/users`, { headers: learnerHeaders })).status, 403);
        assert.equal((await fetch(`${base}/stories`)).status, 401);
        assert.equal((await fetch(`${base}/words/categories`, { headers: learnerHeaders })).status, 404);
        assert.equal((await fetch(`${base}/vocabulary`, { headers: learnerHeaders })).status, 404);

        const settingsUpdate = await fetch(`${base}/user/settings`, {
            method: 'PATCH', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ preferredLevel: 'B1', nativeLanguage: 'Turkish', theme: 'dark', notificationsEnabled: false }),
        });
        assert.equal(settingsUpdate.status, 200);
        const savedSettings = await fetch(`${base}/user/settings`, { headers: learnerHeaders });
        assert.equal(savedSettings.status, 200);
        const settings = await savedSettings.json();
        assert.equal(settings.preferred_level, 'B1');
        assert.equal(settings.theme, 'dark');
        assert.equal(settings.notifications_enabled, 0);

        const reportResponse = await fetch(`${base}/user/report`, { headers: learnerHeaders });
        assert.equal(reportResponse.status, 200);
        const report = await reportResponse.json();
        assert.equal(typeof report.storiesThisWeek, 'number');
        assert.equal(typeof report.quizzesThisWeek, 'number');
        assert.equal(Object.hasOwn(report, 'wordsLearnedThisWeek'), false);

        const registerAdmin = await fetch(`${base}/auth/register`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(admin),
        });
        assert.equal(registerAdmin.status, 201);
        const bootstrap = spawnSync(process.execPath, ['bootstrap-admin.js', admin.email], {
            cwd: serverDirectory,
            env: {
                ...process.env,
                DB_DRIVER: testDatabaseDriver,
                DATABASE_URL: testDatabaseDriver === 'postgres' ? testDatabaseUrl : '',
                DB_PATH: databasePath,
                JWT_SECRET: 'test-only-secret-not-for-production',
                NODE_ENV: 'test',
            },
            encoding: 'utf8',
        });
        assert.equal(bootstrap.status, 0, bootstrap.stderr);

        const adminLogin = await fetch(`${base}/auth/login`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: admin.username, password }),
        });
        assert.equal(adminLogin.status, 200);
        const adminSession = await adminLogin.json();
        const adminHeaders = { Authorization: `Bearer ${adminSession.token}`, 'Content-Type': 'application/json' };
        assert.equal((await fetch(`${base}/admin/users`, { headers: adminHeaders })).status, 200);
        const roleCatalogResponse = await fetch(`${base}/admin/roles`, { headers: adminHeaders });
        assert.equal(roleCatalogResponse.status, 200);
        assert.deepEqual((await roleCatalogResponse.json()).map((role) => role.code).sort(), ['admin', 'editor', 'learner', 'viewer']);

        const story = await seedStoryForUser(databasePath, learnerSession.user.id);
        const privateStory = await seedStoryForUser(databasePath, adminSession.user.id);

        const permissionCases = [
            { permission: 'profile:read:own', method: 'GET', path: '/user/stats' },
            { permission: 'profile:read:own', method: 'GET', path: '/user/settings' },
            { permission: 'profile:update:own', method: 'PATCH', path: '/user/settings', body: { theme: 'invalid' } },
            { permission: 'profile:update:own', method: 'PATCH', path: '/user/profile', body: { username: 'x' } },
            { permission: 'story:read:own', method: 'GET', path: '/stories' },
            { permission: 'story:read:public', method: 'GET', path: `/stories/${story.storyId}` },
            { permission: 'story:read:public', method: 'GET', path: '/stories/explore' },
            { permission: 'story:create', method: 'POST', path: '/stories/generate', body: { level: 'A9', topic: '' } },
            { permission: 'story:update:own', method: 'PATCH', path: '/stories/99999999', body: { topic: 'Matrix story' } },
            { permission: 'story:delete:own', method: 'DELETE', path: '/stories/99999999' },
            { permission: 'story:share', method: 'PATCH', path: '/stories/99999999/share', body: { isShared: true } },
            { permission: 'quiz:submit', method: 'POST', path: '/stories/99999999/quiz-attempts', body: { answers: [] } },
            { permission: 'report:read:own', method: 'GET', path: '/user/quiz-attempts' },
            { permission: 'progress:manage:own', method: 'GET', path: '/stories/99999999/progress' },
            { permission: 'progress:manage:own', method: 'PUT', path: '/stories/99999999/progress', body: { lastPosition: -1 } },
            { permission: 'leaderboard:read', method: 'GET', path: '/leaderboard' },
            { permission: 'report:read:own', method: 'GET', path: '/user/report' },
            { permission: 'bookmark:manage:own', method: 'GET', path: '/user/bookmarks' },
            { permission: 'bookmark:manage:own', method: 'POST', path: '/user/bookmarks', body: {} },
            { permission: 'bookmark:manage:own', method: 'DELETE', path: '/user/bookmarks/99999999' },
            { permission: 'story:read:public', method: 'GET', path: `/stories/${story.storyId}/questions` },
            { permission: 'story:read:public', method: 'GET', path: `/stories/${story.storyId}/comments` },
            { permission: 'comment:create', method: 'POST', path: `/stories/${story.storyId}/comments`, body: {} },
            { permission: 'comment:moderate', method: 'PATCH', path: '/comments/99999999/moderation', body: { status: 'invalid' } },
            { permission: 'notification:read:own', method: 'GET', path: '/user/notifications' },
            { permission: 'notification:read:own', method: 'PATCH', path: '/user/notifications/99999999/read' },
            { permission: 'user:read', method: 'GET', path: '/admin/users' },
            { permission: 'role:read', method: 'GET', path: '/admin/roles' },
            { permission: 'role:assign', method: 'PUT', path: '/admin/users/99999999/roles', body: {} },
        ];
        const permissionsByRole = {
            admin: permissionCases.map((permissionCase) => permissionCase.permission),
            editor: ['story:read:public', 'comment:moderate', 'leaderboard:read'],
            learner: [
                'profile:read:own', 'profile:update:own', 'story:read:own', 'story:read:public',
                'story:create', 'story:update:own', 'story:delete:own', 'story:share', 'quiz:submit',
                'report:read:own', 'progress:manage:own', 'leaderboard:read',
                'bookmark:manage:own', 'comment:create', 'notification:read:own',
            ],
            viewer: ['story:read:public', 'leaderboard:read'],
        };
        for (const role of ['admin', 'editor', 'learner', 'viewer']) {
            let roleHeaders = adminHeaders;
            if (role !== 'admin') {
                const assignRole = await fetch(`${base}/admin/users/${learnerSession.user.id}/roles`, {
                    method: 'PUT', headers: adminHeaders, body: JSON.stringify({ roleCodes: [role] }),
                });
                assert.equal(assignRole.status, 200, `Could not prepare ${role} permission matrix user`);
                roleHeaders = learnerHeaders;
            }
            for (const permissionCase of permissionCases) {
                const allowed = permissionsByRole[role].includes(permissionCase.permission);
                const headers = permissionCase.body
                    ? { ...roleHeaders, 'Content-Type': 'application/json' }
                    : roleHeaders;
                const response = await fetch(`${base}${permissionCase.path}`, {
                    method: permissionCase.method,
                    headers,
                    ...(permissionCase.body ? { body: JSON.stringify(permissionCase.body) } : {}),
                });
                assert.equal(
                    response.status === 403,
                    !allowed,
                    `${role} permission ${permissionCase.permission} on ${permissionCase.method} ${permissionCase.path}: HTTP ${response.status}`,
                );
            }
        }
        const restoreMatrixLearner = await fetch(`${base}/admin/users/${learnerSession.user.id}/roles`, {
            method: 'PUT', headers: adminHeaders, body: JSON.stringify({ roleCodes: ['learner'] }),
        });
        assert.equal(restoreMatrixLearner.status, 200);

        const partnersResponse = await fetch(`${base}/partners`, { headers: learnerHeaders });
        assert.equal(partnersResponse.status, 200);
        assert.ok((await partnersResponse.json()).some((partner) => partner.id === adminSession.user.id));

        const emptyConversation = await fetch(`${base}/messages/${adminSession.user.id}`, { headers: learnerHeaders });
        assert.equal(emptyConversation.status, 200);
        assert.deepEqual(await emptyConversation.json(), []);
        const missingMessageFields = await fetch(`${base}/messages`, {
            method: 'POST', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ receiverId: adminSession.user.id }),
        });
        assert.equal(missingMessageFields.status, 400);
        const sentMessage = await fetch(`${base}/messages`, {
            method: 'POST', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ receiverId: adminSession.user.id, text: 'Hello from the test.' }),
        });
        assert.equal(sentMessage.status, 200);
        assert.equal((await sentMessage.json()).text, 'Hello from the test.');
        const conversation = await fetch(`${base}/messages/${adminSession.user.id}`, { headers: learnerHeaders });
        assert.equal((await conversation.json()).length, 1);

        assert.equal((await fetch(`${base}/messages/bot`, {
            method: 'POST', headers: { ...learnerHeaders, 'Content-Type': 'application/json' }, body: JSON.stringify({}),
        })).status, 400);
        const botReply = await fetch(`${base}/messages/bot`, {
            method: 'POST', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: 'How do I say hello?', history: [], language: 'English' }),
        });
        assert.equal(botReply.status, 200);
        assert.equal((await botReply.json()).text, 'Mock tutor response: How do I say hello?');
        assert.equal((await fetch(`${base}/messages/bot`, {
            method: 'POST', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: 'Mock provider failure' }),
        })).status, 500);

        assert.equal((await fetch(`${base}/translate`, {
            method: 'POST', headers: { ...learnerHeaders, 'Content-Type': 'application/json' }, body: JSON.stringify({}),
        })).status, 400);
        const translation = await fetch(`${base}/translate`, {
            method: 'POST', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: 'Good morning', targetLanguage: 'Turkish' }),
        });
        assert.equal(translation.status, 200);
        assert.equal((await translation.json()).translation, 'Mock Turkish translation: Good morning');
        assert.equal((await fetch(`${base}/translate`, {
            method: 'POST', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: 'Mock provider failure' }),
        })).status, 500);

        const leaderboard = await fetch(`${base}/leaderboard`, { headers: learnerHeaders });
        assert.equal(leaderboard.status, 200);
        assert.ok((await leaderboard.json()).some((entry) => entry.username === `renamed_${process.pid}`));

        const invalidStoryRequest = await fetch(`${base}/stories/generate`, {
            method: 'POST', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ level: 'A9', topic: 'Test topic' }),
        });
        assert.equal(invalidStoryRequest.status, 400);
        const providerFailure = await fetch(`${base}/stories/generate`, {
            method: 'POST', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ level: 'A1', topic: 'Mock provider failure' }),
        });
        assert.equal(providerFailure.status, 503);
        assert.equal((await (await fetch(`${base}/stories`, { headers: learnerHeaders })).json()).length, 1);
        const generatedStory = await fetch(`${base}/stories/generate`, {
            method: 'POST', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ level: 'A1', topic: 'A deterministic test story', sourceLanguage: 'English', targetLanguage: 'Turkish' }),
        });
        assert.equal(generatedStory.status, 201);
        const generatedStoryData = await generatedStory.json();
        assert.equal(generatedStoryData.structured_content.sentences.length, 12);
        assert.equal(generatedStoryData.structured_content.quiz.length, 5);
        assert.ok(generatedStoryData.source_text.includes('The test character'));
        assert.ok(generatedStoryData.translated_text.includes('Deneme karakteri'));
        const generatedQuestions = await fetch(`${base}/stories/${generatedStoryData.id}/questions`, { headers: learnerHeaders });
        assert.equal((await generatedQuestions.json()).length, 5);
        assert.equal((await (await fetch(`${base}/stories`, { headers: learnerHeaders })).json()).length, 2);

        assert.equal((await fetch(`${base}/stories/${privateStory.storyId}`, { headers: learnerHeaders })).status, 404);
        assert.equal((await fetch(`${base}/stories/${privateStory.storyId}`, {
            method: 'DELETE', headers: learnerHeaders,
        })).status, 404);
        assert.equal((await fetch(`${base}/stories/${privateStory.storyId}/progress`, {
            method: 'PUT', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ lastPosition: 1 }),
        })).status, 404);
        const storyList = await fetch(`${base}/stories`, { headers: learnerHeaders });
        assert.equal(storyList.status, 200);
        assert.equal((await storyList.json()).length, 2);

        const questionsResponse = await fetch(`${base}/stories/${story.storyId}/questions`, { headers: learnerHeaders });
        assert.equal(questionsResponse.status, 200);
        const questions = await questionsResponse.json();
        assert.equal(questions.length, 1);
        assert.equal(Object.hasOwn(questions[0].options[0], 'is_correct'), false);
        const duplicateQuizAnswers = await fetch(`${base}/stories/${story.storyId}/quiz-attempts`, {
            method: 'POST', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ answers: [
                { questionId: story.questionId, optionId: story.correctOptionId },
                { questionId: story.questionId, optionId: story.otherOptionId },
            ] }),
        });
        assert.equal(duplicateQuizAnswers.status, 400);

        const progressUpdate = await fetch(`${base}/stories/${story.storyId}/progress`, {
            method: 'PUT', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ lastPosition: 12, completed: false }),
        });
        assert.equal(progressUpdate.status, 200);
        const progressRead = await fetch(`${base}/stories/${story.storyId}/progress`, { headers: learnerHeaders });
        assert.equal((await progressRead.json()).last_position, 12);

        const bookmark = await fetch(`${base}/user/bookmarks`, {
            method: 'POST', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ storyId: story.storyId }),
        });
        assert.equal(bookmark.status, 201);
        assert.equal((await (await fetch(`${base}/user/bookmarks`, { headers: learnerHeaders })).json()).length, 1);
        assert.equal((await fetch(`${base}/user/bookmarks/${story.storyId}`, { method: 'DELETE', headers: learnerHeaders })).status, 200);

        // Disabled notifications must not prevent a successful quiz.
        const disabledQuiz = await fetch(`${base}/stories/${story.storyId}/quiz-attempts`, {
            method: 'POST', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ answers: [{ questionId: story.questionId, optionId: story.correctOptionId }] }),
        });
        assert.equal(disabledQuiz.status, 201);
        assert.equal((await (await fetch(`${base}/user/notifications`, { headers: learnerHeaders })).json()).length, 0);
        const enableNotifications = await fetch(`${base}/user/settings`, {
            method: 'PATCH', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ notificationsEnabled: true }),
        });
        assert.equal(enableNotifications.status, 200);

        const quiz = await fetch(`${base}/stories/${story.storyId}/quiz-attempts`, {
            method: 'POST', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ answers: [{ questionId: story.questionId, optionId: story.correctOptionId }] }),
        });
        assert.equal(quiz.status, 201);
        const quizResult = await quiz.json();
        assert.equal(quizResult.score, 1);
        assert.equal(quizResult.xpEarned, 20);
        assert.equal((await (await fetch(`${base}/user/quiz-attempts`, { headers: learnerHeaders })).json()).length, 2);

        const notifications = await fetch(`${base}/user/notifications`, { headers: learnerHeaders });
        assert.equal(notifications.status, 200);
        const notification = (await notifications.json())[0];
        assert.equal(JSON.parse(notification.payload_json).attemptId, quizResult.attemptId);
        assert.equal((await fetch(`${base}/user/notifications/${notification.id}/read`, {
            method: 'PATCH', headers: learnerHeaders,
        })).status, 200);

        assert.equal((await fetch(`${base}/stories/${story.storyId}/share`, {
            method: 'PATCH', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ isShared: true }),
        })).status, 200);
        assert.equal((await (await fetch(`${base}/stories/explore`, { headers: learnerHeaders })).json()).length, 1);
        const comment = await fetch(`${base}/stories/${story.storyId}/comments`, {
            method: 'POST', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ body: 'Güzel bir test hikâyesi.' }),
        });
        assert.equal(comment.status, 201);
        assert.equal((await (await fetch(`${base}/stories/${story.storyId}/comments`, { headers: learnerHeaders })).json()).length, 1);
        assert.equal((await fetch(`${base}/comments/${(await comment.json()).id}/moderation`, {
            method: 'PATCH', headers: adminHeaders, body: JSON.stringify({ status: 'hidden' }),
        })).status, 200);

        const editorComment = await fetch(`${base}/stories/${story.storyId}/comments`, {
            method: 'POST', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ body: 'Editör moderasyonunu doğrula.' }),
        });
        assert.equal(editorComment.status, 201);
        const editorCommentId = (await editorComment.json()).id;
        const makeEditor = await fetch(`${base}/admin/users/${learnerSession.user.id}/roles`, {
            method: 'PUT', headers: adminHeaders, body: JSON.stringify({ roleCodes: ['editor'] }),
        });
        assert.deepEqual((await makeEditor.json()).roles, ['editor']);
        assert.equal((await fetch(`${base}/admin/users`, { headers: learnerHeaders })).status, 403);
        assert.equal((await fetch(`${base}/comments/${editorCommentId}/moderation`, {
            method: 'PATCH', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'hidden' }),
        })).status, 200);

        const selfDemotion = await fetch(`${base}/admin/users/${adminSession.user.id}/roles`, {
            method: 'PUT', headers: adminHeaders, body: JSON.stringify({ roleCodes: ['editor'] }),
        });
        assert.equal(selfDemotion.status, 409);

        const roleChange = await fetch(`${base}/admin/users/${learnerSession.user.id}/roles`, {
            method: 'PUT', headers: adminHeaders, body: JSON.stringify({ roleCodes: ['viewer'] }),
        });
        assert.equal(roleChange.status, 200);
        assert.deepEqual((await roleChange.json()).roles, ['viewer']);

        const deniedStoryCreation = await fetch(`${base}/stories/generate`, {
            method: 'POST', headers: learnerHeaders, body: JSON.stringify({ level: 'A1', topic: 'A test topic' }),
        });
        assert.equal(deniedStoryCreation.status, 403);
        assert.equal((await fetch(`${base}/stories/${story.storyId}`, { headers: learnerHeaders })).status, 200);
        assert.equal((await fetch(`${base}/stories`, { headers: learnerHeaders })).status, 403);
        assert.equal((await fetch(`${base}/stories/${story.storyId}/progress`, { headers: learnerHeaders })).status, 403);
        assert.equal((await fetch(`${base}/stories/${story.storyId}`, { method: 'DELETE', headers: learnerHeaders })).status, 403);
        assert.equal((await fetch(`${base}/stories/${story.storyId}/comments`, {
            method: 'POST', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ body: 'Viewer yorumu' }),
        })).status, 403);

        const restoreLearner = await fetch(`${base}/admin/users/${learnerSession.user.id}/roles`, {
            method: 'PUT', headers: adminHeaders, body: JSON.stringify({ roleCodes: ['learner'] }),
        });
        assert.equal(restoreLearner.status, 200);
        assert.equal((await fetch(`${base}/stories/${story.storyId}`, {
            method: 'PATCH', headers: { ...learnerHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify({ topic: 'Updated test story' }),
        })).status, 200);
        const deletedStory = await fetch(`${base}/stories/${story.storyId}`, {
            method: 'DELETE', headers: learnerHeaders,
        });
        assert.equal(deletedStory.status, 200, await deletedStory.text());
        assert.equal((await fetch(`${base}/stories/${story.storyId}`, { headers: learnerHeaders })).status, 404);
    } finally {
        if (child) {
            child.kill();
            await new Promise((resolve) => child.once('exit', resolve));
        }
        if (testDatabaseDriver === 'sqlite') {
            for (const suffix of ['', '-shm', '-wal']) {
                try { fs.rmSync(databasePath + suffix, { force: true }); } catch (_) { /* Cleanup best effort. */ }
            }
        }
    }
});

if (process.env.DB_DRIVER === 'postgres' || (!process.env.DB_DRIVER && process.env.DATABASE_URL)) {
    module.exports = require('./postgresDb');
} else {
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = process.env.DB_PATH || path.resolve(__dirname, 'stories.db');
const db = new sqlite3.Database(dbPath);
db.dialect = 'sqlite';

const run = (sql, params = []) => new Promise((resolve, reject) => {
    db.run(sql, params, function (error) {
        if (error) return reject(error);
        resolve({ lastID: this.lastID, changes: this.changes });
    });
});

const get = (sql, params = []) => new Promise((resolve, reject) => {
    db.get(sql, params, (error, row) => error ? reject(error) : resolve(row));
});

const all = (sql, params = []) => new Promise((resolve, reject) => {
    db.all(sql, params, (error, rows) => error ? reject(error) : resolve(rows));
});

db.transaction = async (work) => {
    await run('BEGIN IMMEDIATE');
    try {
        const result = await work({ run, get, all });
        await run('COMMIT');
        return result;
    } catch (error) {
        await run('ROLLBACK');
        throw error;
    }
};

async function ensureColumn(table, column, definition) {
    const columns = await all(`PRAGMA table_info(${table})`);
    if (!columns.some((item) => item.name === column)) {
        await run(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    }
}

async function initializeDatabase() {
    await run('PRAGMA foreign_keys = ON');
    await run(`CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`);

    await run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        email TEXT,
        preferred_level TEXT,
        native_language TEXT,
        avatar TEXT,
        xp INTEGER DEFAULT 0,
        level INTEGER DEFAULT 1,
        streak INTEGER DEFAULT 0,
        last_activity_date TEXT,
        mastery_level INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    for (const [column, definition] of [
        ['xp', 'INTEGER DEFAULT 0'],
        ['level', 'INTEGER DEFAULT 1'],
        ['streak', 'INTEGER DEFAULT 0'],
        ['last_activity_date', 'TEXT'],
        ['email', 'TEXT'],
        ['preferred_level', 'TEXT'],
        ['native_language', 'TEXT'],
        ['avatar', 'TEXT'],
        ['mastery_level', 'INTEGER DEFAULT 1'],
    ]) await ensureColumn('users', column, definition);
    await run("UPDATE users SET username = trim(username) WHERE id > 0");
    await run("UPDATE users SET email = lower(trim(email)) WHERE email IS NOT NULL");
    await run('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email)');
    await run('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username_ci ON users(lower(username))');
    await run('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_ci ON users(lower(email)) WHERE email IS NOT NULL');

    const legacyPasswordRows = await all("SELECT id, password FROM users WHERE password NOT LIKE '$2a$%' AND password NOT LIKE '$2b$%' AND password NOT LIKE '$2y$%'");
    for (const user of legacyPasswordRows) {
        await run('UPDATE users SET password = ? WHERE id = ?', [await bcrypt.hash(user.password, 10), user.id]);
    }
    await run(`INSERT OR IGNORE INTO schema_migrations (version, name)
        VALUES (2, 'hash_legacy_passwords')`);

    await run(`CREATE TABLE IF NOT EXISTS stories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        level TEXT NOT NULL,
        topic TEXT NOT NULL,
        source_language TEXT NOT NULL,
        target_language TEXT NOT NULL,
        source_text TEXT NOT NULL,
        translated_text TEXT NOT NULL,
        structured_content TEXT,
        is_shared INTEGER DEFAULT 0,
        cover_image TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )`);
    for (const [column, definition] of [
        ['structured_content', 'TEXT'],
        ['is_shared', 'INTEGER DEFAULT 0'],
        ['cover_image', 'TEXT'],
    ]) await ensureColumn('stories', column, definition);

    // Preserve legacy tables and data; these modules are excluded from the mobile scope.
    await run(`CREATE TABLE IF NOT EXISTS user_vocabulary (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        word TEXT NOT NULL,
        translation TEXT NOT NULL,
        example TEXT,
        level TEXT,
        status TEXT CHECK(status IN ('learning', 'learned')) DEFAULT 'learning',
        last_reviewed DATETIME,
        next_review_date DATETIME,
        review_interval INTEGER DEFAULT 0,
        easiness_factor REAL DEFAULT 2.5,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        UNIQUE(user_id, word)
    )`);
    for (const [column, definition] of [
        ['last_reviewed', 'DATETIME'],
        ['next_review_date', 'DATETIME'],
        ['review_interval', 'INTEGER DEFAULT 0'],
        ['easiness_factor', 'REAL DEFAULT 2.5'],
    ]) await ensureColumn('user_vocabulary', column, definition);
    await run(`CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sender_id INTEGER,
        receiver_id INTEGER,
        text TEXT NOT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (sender_id) REFERENCES users(id),
        FOREIGN KEY (receiver_id) REFERENCES users(id)
    )`);
    await run(`CREATE TABLE IF NOT EXISTS core_vocabulary (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        level TEXT NOT NULL,
        word TEXT NOT NULL,
        translation TEXT NOT NULL,
        type TEXT,
        category TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(level, word)
    )`);
    await ensureColumn('core_vocabulary', 'category', 'TEXT');

    const tables = [
        `CREATE TABLE IF NOT EXISTS roles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT NOT NULL UNIQUE,
            name TEXT NOT NULL,
            description TEXT NOT NULL DEFAULT ''
        )`,
        `CREATE TABLE IF NOT EXISTS permissions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT NOT NULL UNIQUE,
            description TEXT NOT NULL DEFAULT ''
        )`,
        `CREATE TABLE IF NOT EXISTS user_roles (
            user_id INTEGER NOT NULL,
            role_id INTEGER NOT NULL,
            assigned_by INTEGER,
            assigned_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (user_id, role_id),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (role_id) REFERENCES roles(id),
            FOREIGN KEY (assigned_by) REFERENCES users(id)
        )`,
        `CREATE TABLE IF NOT EXISTS role_permissions (
            role_id INTEGER NOT NULL,
            permission_id INTEGER NOT NULL,
            PRIMARY KEY (role_id, permission_id),
            FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
            FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS user_settings (
            user_id INTEGER PRIMARY KEY,
            preferred_level TEXT NOT NULL DEFAULT 'A1',
            native_language TEXT NOT NULL DEFAULT 'Turkish',
            notifications_enabled INTEGER NOT NULL DEFAULT 1,
            theme TEXT NOT NULL DEFAULT 'system',
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS story_translations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            story_id INTEGER NOT NULL,
            language_code TEXT NOT NULL,
            title TEXT NOT NULL,
            body TEXT NOT NULL,
            version INTEGER NOT NULL DEFAULT 1,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            UNIQUE (story_id, language_code),
            FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS comprehension_questions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            story_id INTEGER NOT NULL,
            language_code TEXT NOT NULL DEFAULT 'English',
            prompt TEXT NOT NULL,
            order_no INTEGER NOT NULL DEFAULT 0,
            FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS question_options (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            question_id INTEGER NOT NULL,
            label TEXT NOT NULL,
            is_correct INTEGER NOT NULL DEFAULT 0 CHECK (is_correct IN (0, 1)),
            order_no INTEGER NOT NULL DEFAULT 0,
            FOREIGN KEY (question_id) REFERENCES comprehension_questions(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS quiz_attempts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            story_id INTEGER NOT NULL,
            score INTEGER NOT NULL DEFAULT 0,
            total_questions INTEGER NOT NULL DEFAULT 0,
            started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            completed_at DATETIME,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS quiz_answers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            attempt_id INTEGER NOT NULL,
            question_id INTEGER NOT NULL,
            option_id INTEGER,
            answer_text TEXT,
            is_correct INTEGER NOT NULL DEFAULT 0 CHECK (is_correct IN (0, 1)),
            FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(id) ON DELETE CASCADE,
            FOREIGN KEY (question_id) REFERENCES comprehension_questions(id),
            FOREIGN KEY (option_id) REFERENCES question_options(id)
        )`,
        `CREATE TABLE IF NOT EXISTS reading_progress (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            story_id INTEGER NOT NULL,
            last_position INTEGER NOT NULL DEFAULT 0,
            completed_at DATETIME,
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            UNIQUE (user_id, story_id),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS bookmarks (
            user_id INTEGER NOT NULL,
            story_id INTEGER NOT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (user_id, story_id),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS story_shares (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            story_id INTEGER NOT NULL,
            shared_by INTEGER NOT NULL,
            visibility TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'unlisted')),
            shared_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            UNIQUE (story_id, shared_by),
            FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE,
            FOREIGN KEY (shared_by) REFERENCES users(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS story_comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            story_id INTEGER NOT NULL,
            user_id INTEGER NOT NULL,
            body TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 2000),
            status TEXT NOT NULL DEFAULT 'visible' CHECK (status IN ('visible', 'hidden')),
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS notifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            type TEXT NOT NULL,
            payload_json TEXT NOT NULL DEFAULT '{}',
            read_at DATETIME,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS xp_transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            source_type TEXT NOT NULL,
            source_id INTEGER,
            amount INTEGER NOT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )`,
    ];
    for (const sql of tables) await run(sql);

    const indexes = [
        'CREATE INDEX IF NOT EXISTS idx_stories_user_created ON stories(user_id, created_at DESC)',
        'CREATE INDEX IF NOT EXISTS idx_questions_story_order ON comprehension_questions(story_id, order_no)',
        'CREATE INDEX IF NOT EXISTS idx_attempts_user_date ON quiz_attempts(user_id, started_at DESC)',
        'CREATE INDEX IF NOT EXISTS idx_comments_story_date ON story_comments(story_id, created_at DESC)',
        'CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications(user_id, read_at, created_at DESC)',
        'CREATE INDEX IF NOT EXISTS idx_xp_user_date ON xp_transactions(user_id, created_at DESC)',
    ];
    for (const sql of indexes) await run(sql);

    const roles = [
        ['admin', 'Administrator', 'Full system administration'],
        ['editor', 'Editor', 'Community story and comment moderation'],
        ['learner', 'Learner', 'Default learning account'],
        ['viewer', 'Viewer', 'Read-only community access'],
    ];
    for (const role of roles) {
        await run('INSERT OR IGNORE INTO roles (code, name, description) VALUES (?, ?, ?)', role);
    }

    const permissionDescriptions = {
        'story:create': 'Generate a story',
        'story:read:own': 'Read own stories',
        'story:update:own': 'Update own stories',
        'story:delete:own': 'Delete own stories',
        'story:share': 'Share own stories',
        'story:read:public': 'Read public stories',
        'story:moderate': 'Moderate community stories',
        'quiz:submit': 'Submit comprehension quizzes',
        'bookmark:manage:own': 'Manage own bookmarks',
        'progress:manage:own': 'Manage own reading progress',
        'comment:create': 'Create comments',
        'comment:moderate': 'Moderate comments',
        'profile:read:own': 'Read own profile',
        'profile:update:own': 'Update own profile',
        'notification:read:own': 'Read own notifications',
        'report:read:own': 'Read own activity report',
        'user:read': 'Read user directory',
        'user:update': 'Update user accounts',
        'role:read': 'Read role catalog',
        'role:assign': 'Assign user roles',
        'leaderboard:read': 'Read leaderboard',
    };
    for (const [code, description] of Object.entries(permissionDescriptions)) {
        await run('INSERT OR IGNORE INTO permissions (code, description) VALUES (?, ?)', [code, description]);
    }

    const permissionsByRole = {
        admin: Object.keys(permissionDescriptions),
        editor: ['story:read:public', 'story:moderate', 'comment:moderate', 'leaderboard:read'],
        learner: [
            'story:create', 'story:read:own', 'story:update:own', 'story:delete:own',
            'story:share', 'story:read:public', 'quiz:submit', 'bookmark:manage:own', 'progress:manage:own',
            'comment:create', 'profile:read:own', 'profile:update:own',
            'notification:read:own', 'report:read:own', 'leaderboard:read',
        ],
        viewer: ['story:read:public', 'leaderboard:read'],
    };
    for (const [roleCode, permissionCodes] of Object.entries(permissionsByRole)) {
        for (const permissionCode of permissionCodes) {
            await run(`INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
                SELECT r.id, p.id FROM roles r, permissions p WHERE r.code = ? AND p.code = ?`,
            [roleCode, permissionCode]);
        }
    }

    // Existing accounts retain data and receive the least-privileged role only when unassigned.
    await run(`INSERT OR IGNORE INTO user_roles (user_id, role_id)
        SELECT u.id, r.id FROM users u JOIN roles r ON r.code = 'learner'
        WHERE u.id > 0 AND NOT EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id)`);
    await run(`INSERT OR IGNORE INTO user_settings (user_id, preferred_level, native_language)
        SELECT id, COALESCE(preferred_level, 'A1'), COALESCE(native_language, 'Turkish')
        FROM users WHERE id > 0`);
    await run(`INSERT OR IGNORE INTO story_translations (story_id, language_code, title, body)
        SELECT id, source_language, topic, source_text FROM stories`);
    await run(`INSERT OR IGNORE INTO story_translations (story_id, language_code, title, body)
        SELECT id, target_language, topic, translated_text FROM stories`);
    await run(`INSERT OR IGNORE INTO story_shares (story_id, shared_by, visibility)
        SELECT id, user_id, 'public' FROM stories WHERE is_shared = 1 AND user_id IS NOT NULL`);
    await run(`INSERT OR IGNORE INTO schema_migrations (version, name)
        VALUES (1, 'core_story_learning_and_rbac')`);

    const bot = await get('SELECT id FROM users WHERE id = 0');
    if (!bot) {
        await run(`INSERT INTO users
            (id, username, password, email, preferred_level, native_language)
            VALUES (0, 'AI_Teacher_Bot', ?, 'bot@system.local', 'All', 'AI')`,
        [await bcrypt.hash('bot_pass_no_login', 10)]);
    }
    console.log('Database schema and role permissions are ready.');
}

db.ready = new Promise((resolve, reject) => {
    db.once('open', () => initializeDatabase().then(resolve, reject));
    db.once('error', reject);
});

module.exports = db;
}

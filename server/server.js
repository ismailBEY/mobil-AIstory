const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const db = require('./db');
const storyService = require('./storyService');
const ollamaStoryService = require('./ollamaStoryService');
const authMiddleware = require('./authMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';
if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be configured in production.');
}

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ limit: '5mb', extended: true }));

const runDb = (sql, params = []) => new Promise((resolve, reject) => {
    db.run(sql, params, function (error) {
        if (error) return reject(error);
        resolve({ lastID: this.lastID, changes: this.changes });
    });
});

async function saveStoryLearningData(storyId, sourceLanguage, targetLanguage, storyData) {
    await runDb(`INSERT OR REPLACE INTO story_translations
        (story_id, language_code, title, body, version)
        VALUES (?, ?, ?, ?, 1)`, [storyId, sourceLanguage, storyData.title || 'Story',
        (storyData.sentences || []).map((item) => item.source).join(' ')]);
    await runDb(`INSERT OR REPLACE INTO story_translations
        (story_id, language_code, title, body, version)
        VALUES (?, ?, ?, ?, 1)`, [storyId, targetLanguage, storyData.title || 'Story',
        (storyData.sentences || []).map((item) => item.target).join(' ')]);

    for (const [questionIndex, quizItem] of (storyData.quiz || []).entries()) {
        if (!quizItem || typeof quizItem.question !== 'string' || !Array.isArray(quizItem.options)) continue;
        const question = await runDb(`INSERT INTO comprehension_questions
            (story_id, language_code, prompt, order_no) VALUES (?, ?, ?, ?)`,
        [storyId, targetLanguage, quizItem.question, questionIndex]);
        for (const [optionIndex, label] of quizItem.options.entries()) {
            if (typeof label !== 'string') continue;
            await runDb(`INSERT INTO question_options
                (question_id, label, is_correct, order_no) VALUES (?, ?, ?, ?)`,
            [question.lastID, label, optionIndex === Number(quizItem.correctIndex) ? 1 : 0, optionIndex]);
        }
    }
}

function userCanReadStory(userId, storyId, callback) {
    db.get(`SELECT s.* FROM stories s
        WHERE s.id = ? AND (s.user_id = ? OR s.is_shared = 1)`,
    [storyId, userId], callback);
}

// --- Authentication Routes ---

// Register
app.post('/api/auth/register', async (req, res) => {
    const { username, password, nativeLanguage } = req.body;
    const normalizedUsername = typeof username === 'string' ? username.trim() : String(username || '');
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : req.body.email;
    if (!username || !password || !email) return res.status(400).json({ error: 'Username, password and email are required' });
    if (String(username).trim().length < 3 || String(username).trim().length > 32) {
        return res.status(400).json({ error: 'Username must be between 3 and 32 characters' });
    }
    if (String(password).length < 6 || String(password).length > 128) {
        return res.status(400).json({ error: 'Password must be between 6 and 128 characters' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
        return res.status(400).json({ error: 'A valid email is required' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        db.run('INSERT INTO users (username, password, email, preferred_level, native_language, xp) VALUES (?, ?, ?, ?, ?, ?)', 
            [normalizedUsername, hashedPassword, email, 'A1', nativeLanguage || 'Türkçe', 100],
            function (err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    if (err.message.includes('email')) {
                        return res.status(400).json({ error: 'Email already exists' });
                    }
                    return res.status(400).json({ error: 'Username already exists' });
                }
                return res.status(500).json({ error: err.message });
            }
            const userId = this.lastID;
            db.run(`INSERT INTO user_roles (user_id, role_id)
                SELECT ?, id FROM roles WHERE code = 'learner'`, [userId], (roleError) => {
                if (roleError) {
                    db.run('DELETE FROM users WHERE id = ?', [userId]);
                    return res.status(500).json({ error: 'Could not assign the default account role' });
                }
                db.run(`INSERT OR IGNORE INTO user_settings (user_id, preferred_level, native_language)
                    VALUES (?, 'A1', ?)`, [userId, nativeLanguage || 'Türkçe'], (settingsError) => {
                    if (settingsError) {
                        db.run('DELETE FROM users WHERE id = ?', [userId]);
                        return res.status(500).json({ error: 'Could not initialize account settings' });
                    }
                    res.status(201).json({ message: 'User registered successfully', userId, roles: ['learner'] });
                });
            });
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error during registration' });
    }
});

// Login
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body; // username here can be username or email
    if (!username || !password) return res.status(400).json({ error: 'Username/Email and password are required' });

    const loginIdentifier = String(username).trim();
    db.get('SELECT * FROM users WHERE username = ? COLLATE NOCASE OR email = ? COLLATE NOCASE', [loginIdentifier, loginIdentifier], async (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(400).json({ error: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

        // Update streak on login
        const today = new Date().toISOString().split('T')[0];
        const lastDate = user.last_activity_date;
        let newStreak = user.streak || 0;

        if (!lastDate) {
            newStreak = 1;
        } else if (lastDate !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];

            if (lastDate === yesterdayStr) {
                newStreak += 1;
            } else {
                newStreak = 1;
            }
        }

        db.run('UPDATE users SET streak = ?, last_activity_date = ? WHERE id = ?', [newStreak, today, user.id]);
        db.all(`SELECT r.code FROM user_roles ur JOIN roles r ON r.id = ur.role_id
            WHERE ur.user_id = ? ORDER BY r.code`, [user.id], (roleError, roleRows) => {
            if (roleError) return res.status(500).json({ error: 'Could not load account roles' });
            const roles = (roleRows || []).map((row) => row.code);
            const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '1d' });
            res.json({ token, user: {
                id: user.id, username: user.username, email: user.email, xp: user.xp,
                level: user.level, preferred_level: user.preferred_level,
                native_language: user.native_language, streak: newStreak,
                roles,
            } });
        });
    });
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
    db.get(`SELECT id, username, email, xp, level, streak, native_language,
        preferred_level, avatar, created_at FROM users WHERE id = ?`, [req.user.id], (error, user) => {
        if (error) return res.status(500).json({ error: 'Could not load account' });
        if (!user) return res.status(404).json({ error: 'User not found' });
        db.all(`SELECT r.code FROM user_roles ur JOIN roles r ON r.id = ur.role_id
            WHERE ur.user_id = ? ORDER BY r.code`, [req.user.id], (roleError, rows) => {
            if (roleError) return res.status(500).json({ error: 'Could not load account roles' });
            res.json({ ...user, roles: (rows || []).map((row) => row.code) });
        });
    });
});

// Get user stats
app.get('/api/user/stats', authMiddleware, authMiddleware.requirePermission('profile:read:own'), (req, res) => {
    db.get('SELECT username, email, xp, level, streak, last_activity_date, native_language, preferred_level, created_at, avatar FROM users WHERE id = ?', [req.user.id], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(404).json({ error: 'User not found' });

        const ranks = [
            { min: 0, title: 'Acemi' },
            { min: 100, title: 'Gezgin' },
            { min: 500, title: 'Bilge' },
            { min: 1500, title: 'Üstat' },
            { min: 3000, title: 'Efsane' }
        ];

        const currentRank = [...ranks].reverse().find(r => (user?.xp || 0) >= r.min);
        const nextRank = ranks[ranks.indexOf(currentRank) + 1] || null;

        res.json({ 
            ...user, 
            rank: currentRank.title, 
            nextRank: nextRank ? nextRank.title : null,
            nextRankMin: nextRank ? nextRank.min : null 
        });
    });
});

// Update user settings
app.patch('/api/user/settings', authMiddleware, authMiddleware.requirePermission('profile:update:own'), (req, res) => {
    const { nativeLanguage, preferredLevel, notificationsEnabled, theme } = req.body;
    if (preferredLevel !== undefined && !['A1', 'A2', 'B1', 'B2', 'C1'].includes(preferredLevel)) {
        return res.status(400).json({ error: 'Invalid learning level' });
    }
    if (theme !== undefined && !['system', 'light', 'dark'].includes(theme)) {
        return res.status(400).json({ error: 'Invalid theme' });
    }
    if (notificationsEnabled !== undefined && typeof notificationsEnabled !== 'boolean') {
        return res.status(400).json({ error: 'notificationsEnabled must be a boolean' });
    }
    db.run(`UPDATE users SET native_language = COALESCE(?, native_language),
        preferred_level = COALESCE(?, preferred_level) WHERE id = ?`,
    [nativeLanguage || null, preferredLevel || null, req.user.id], function (err) {
        if (err) return res.status(500).json({ error: 'Could not update user settings' });
        db.run(`INSERT INTO user_settings (user_id, preferred_level, native_language, notifications_enabled, theme)
            VALUES (?, COALESCE(?, 'A1'), COALESCE(?, 'Turkish'), COALESCE(?, 1), COALESCE(?, 'system'))
            ON CONFLICT(user_id) DO UPDATE SET
            preferred_level = COALESCE(?, user_settings.preferred_level),
            native_language = COALESCE(?, user_settings.native_language),
            notifications_enabled = COALESCE(?, user_settings.notifications_enabled),
            theme = COALESCE(?, user_settings.theme), updated_at = CURRENT_TIMESTAMP`,
        [req.user.id, preferredLevel || null, nativeLanguage || null,
            notificationsEnabled === undefined ? null : Number(notificationsEnabled), theme || null,
            preferredLevel || null, nativeLanguage || null,
            notificationsEnabled === undefined ? null : Number(notificationsEnabled), theme || null],
        (settingsError) => {
            if (settingsError) return res.status(500).json({ error: 'Could not save user settings' });
            res.json({ message: 'Settings updated' });
        });
    });
});

// Update profile picture (Base64)
app.patch('/api/user/profile-picture', authMiddleware, (req, res) => {
    const { avatar } = req.body;
    if (!avatar) return res.status(400).json({ error: 'Avatar data is required' });

    db.run('UPDATE users SET avatar = ? WHERE id = ?', [avatar, req.user.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Profile picture updated' });
    });
});

// Delete profile picture
app.delete('/api/user/profile-picture', authMiddleware, (req, res) => {
    db.run('UPDATE users SET avatar = NULL WHERE id = ?', [req.user.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Profile picture deleted' });
    });
});

// Change password
app.patch('/api/user/change-password', authMiddleware, (req, res) => {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Current and new password are required' });
    if (String(newPassword).length < 6 || String(newPassword).length > 128) {
        return res.status(400).json({ error: 'New password must be between 6 and 128 characters' });
    }

    db.get('SELECT password FROM users WHERE id = ?', [req.user.id], async (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(404).json({ error: 'User not found' });

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) return res.status(400).json({ error: 'Mevcut şifre hatalı' });

        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        db.run('UPDATE users SET password = ? WHERE id = ?', [hashedNewPassword, req.user.id], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Password changed successfully' });
        });
    });
});

// --- Chat & Partner Routes ---

// Get potential language partners
app.get('/api/partners', authMiddleware, (req, res) => {
    // Get current user's preferred level to show relevant partners
    db.get('SELECT preferred_level FROM users WHERE id = ?', [req.user.id], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        
        // Find users who speak target languages (English for now as it's the main focus) 
        // and project specific logic would be: find users whose native_language is 'English' if our target is English
        // For simplicity: list users who are NOT the current user
        db.all('SELECT id, username, avatar, native_language, preferred_level FROM users WHERE id != ? LIMIT 20', [req.user.id], (err, partners) => {
            if (err) {
                console.error("Partners query error:", err);
                return res.status(500).json({ error: err.message });
            }
            res.json(partners);
        });
    });
});

// Get messages with a partner
app.get('/api/messages/:partnerId', authMiddleware, (req, res) => {
    const partnerId = req.params.partnerId;
    db.all(`
        SELECT * FROM messages 
        WHERE (sender_id = ? AND receiver_id = ?) 
           OR (sender_id = ? AND receiver_id = ?)
        ORDER BY timestamp ASC
    `, [req.user.id, partnerId, partnerId, req.user.id], (err, messages) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(messages);
    });
});

// Send a message
app.post('/api/messages', authMiddleware, (req, res) => {
    const { receiverId, text } = req.body;
    if (!receiverId || !text) return res.status(400).json({ error: 'Receiver and text are required' });

    db.run('INSERT INTO messages (sender_id, receiver_id, text) VALUES (?, ?, ?)', 
        [req.user.id, receiverId, text], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, sender_id: req.user.id, receiver_id: receiverId, text, timestamp: new Date() });
    });
});

// AI Bot Chat Support
app.post('/api/messages/bot', authMiddleware, async (req, res) => {
    const { text, history, language } = req.body;
    
    if (!text) {
        return res.status(400).json({ error: 'Message text is required' });
    }

    try {
        const userLevel = req.user.preferred_level || 'A2';
        const targetLanguage = language || 'English'; // Default to English if not provided
        
        // Generate AI response via Gemini
        const aiResponseText = await storyService.generateChatResponse(history, text, targetLanguage, userLevel);
        
        // Save user's message to DB
        db.run('INSERT INTO messages (sender_id, receiver_id, text) VALUES (?, ?, ?)', [req.user.id, 0, text]);

        // Save bot's response to DB
        db.run('INSERT INTO messages (sender_id, receiver_id, text) VALUES (?, ?, ?)', [0, req.user.id, aiResponseText], function(err) {
            if (err) {
                console.error("Error saving bot message:", err);
                return res.status(500).json({ error: 'Mesaj kaydedilemedi.' });
            }
            
            // Send simulated message response
            res.json({ 
                id: this.lastID, 
                sender_id: 0, 
                receiver_id: req.user.id, 
                text: aiResponseText, 
                timestamp: new Date() 
            });
        });

    } catch (error) {
        console.error("AI Bot Error:", error);
        res.status(500).json({ error: 'Sanal öğretmen şu anda yanıt veremiyor. Lütfen tekrar deneyin.' });
    }
});

// Translation API support
app.post('/api/translate', authMiddleware, async (req, res) => {
    const { text, targetLanguage } = req.body;
    
    if (!text) {
        return res.status(400).json({ error: 'Text to translate is required' });
    }

    try {
        const translation = await storyService.translateText(text, targetLanguage || 'Turkish');
        res.json({ translation });
    } catch (error) {
        console.error("Translation Error:", error);
        res.status(500).json({ error: 'Çeviri şu anda yapılamıyor.' });
    }
});

// --- Protected Story Routes ---

// Get all saved stories for the logged-in user
app.get('/api/stories', authMiddleware, authMiddleware.requirePermission('story:read:own'), (req, res) => {
    db.all('SELECT * FROM stories WHERE user_id = ? ORDER BY created_at DESC', [req.user.id], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// This fixed path must be registered before /stories/:id.
app.get('/api/stories/explore', authMiddleware, authMiddleware.requirePermission('story:read:public'), (req, res) => {
    db.all(`
        SELECT s.*, u.username
        FROM stories s
        JOIN users u ON s.user_id = u.id
        WHERE s.is_shared = 1
        ORDER BY s.created_at DESC
        LIMIT 50
    `, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Generate and save a new story for the logged-in user
app.post('/api/stories/generate', authMiddleware, authMiddleware.requirePermission('story:create'), async (req, res) => {
    console.log('--- New Story Generation Request Received ---');
    const { level, topic, sourceLanguage, targetLanguage } = req.body;

    const sLang = typeof sourceLanguage === 'string' ? sourceLanguage.trim() : 'English';
    const tLang = typeof targetLanguage === 'string' ? targetLanguage.trim() : 'Turkish';
    const normalizedTopic = typeof topic === 'string' ? topic.trim() : '';

    console.log(`User ID: ${req.user.id}, Level: ${level}, From: ${sLang}, To: ${tLang}`);

    if (!['A1', 'A2', 'B1', 'B2', 'C1'].includes(level)) {
        return res.status(400).json({ error: 'A valid CEFR level is required.' });
    }
    if (!normalizedTopic || normalizedTopic.length > 160) {
        return res.status(400).json({ error: 'Topic must be between 1 and 160 characters.' });
    }
    const languages = ['English', 'Turkish', 'Spanish', 'French', 'German', 'Italian'];
    if (!languages.includes(sLang) || !languages.includes(tLang) || sLang === tLang) {
        return res.status(400).json({ error: 'Choose two supported, different languages.' });
    }

    let savedStoryId;
    try {
        // Generate story and cover data in parallel
        const [storyData, coverData] = await Promise.all([
            ollamaStoryService.generateStory(level, normalizedTopic, sLang, tLang),
            Promise.resolve({ emoji: '📖', gradient: ['#236B4A', '#A8D5BA'] })
        ]);

        const sourceText = storyData.sentences.map(s => s.source).join(' ');
        const translatedText = storyData.sentences.map(s => s.target).join(' ');
        const structuredContent = JSON.stringify(storyData);
        const coverImage = JSON.stringify(coverData);

        const inserted = await runDb(`INSERT INTO stories
            (user_id, level, topic, source_language, target_language, source_text,
             translated_text, structured_content, cover_image)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [req.user.id, level, normalizedTopic, sLang, tLang, sourceText, translatedText, structuredContent, coverImage]);
        savedStoryId = inserted.lastID;
        await saveStoryLearningData(savedStoryId, sLang, tLang, storyData);
        await runDb(`INSERT INTO xp_transactions (user_id, source_type, source_id, amount)
            VALUES (?, 'story_generated', ?, 50)`, [req.user.id, savedStoryId]);
        await runDb('UPDATE users SET xp = xp + 50 WHERE id = ?', [req.user.id]);
        await runDb(`INSERT INTO notifications (user_id, type, payload_json) VALUES (?, 'story_generated', ?)`,
            [req.user.id, JSON.stringify({ message: `Hikâyen hazır: ${normalizedTopic}`, storyId: savedStoryId })]);

        res.status(201).json({
            id: savedStoryId,
            user_id: req.user.id,
            level,
            topic: normalizedTopic,
            source_language: sLang,
            target_language: tLang,
            source_text: sourceText,
            translated_text: translatedText,
            structured_content: storyData,
            cover_image: coverData
        });

    } catch (error) {
        console.error('Story generation error:', error);
        if (savedStoryId) await runDb('DELETE FROM stories WHERE id = ?', [savedStoryId]).catch(() => {});
        res.status(503).json({ error: 'Yerel hikâye üretimi başarısız. Ollama bağlantısını ve modeli kontrol edin.' });
    }
});

app.get('/api/stories/:id', authMiddleware, authMiddleware.requirePermission('story:read:public'), (req, res) => {
    userCanReadStory(req.user.id, req.params.id, (error, story) => {
        if (error) return res.status(500).json({ error: 'Could not load story' });
        if (!story) return res.status(404).json({ error: 'Story not found' });
        try {
            story.structured_content = story.structured_content ? JSON.parse(story.structured_content) : null;
            story.cover_image = story.cover_image ? JSON.parse(story.cover_image) : null;
        } catch (_) {
            story.structured_content = null;
            story.cover_image = null;
        }
        res.json(story);
    });
});

app.patch('/api/stories/:id', authMiddleware, authMiddleware.requirePermission('story:update:own'), (req, res) => {
    const topic = typeof req.body.topic === 'string' ? req.body.topic.trim() : '';
    if (!topic || topic.length > 160) return res.status(400).json({ error: 'Topic must be between 1 and 160 characters' });
    db.run('UPDATE stories SET topic = ? WHERE id = ? AND user_id = ?', [topic, req.params.id, req.user.id], function (error) {
        if (error) return res.status(500).json({ error: 'Could not update story' });
        if (!this.changes) return res.status(404).json({ error: 'Story not found' });
        res.json({ id: Number(req.params.id), topic });
    });
});

app.get('/api/stories/:id/questions', authMiddleware, authMiddleware.requirePermission('story:read:public'), (req, res) => {
    userCanReadStory(req.user.id, req.params.id, (storyError, story) => {
        if (storyError) return res.status(500).json({ error: 'Could not validate story access' });
        if (!story) return res.status(404).json({ error: 'Story not found' });
        db.all(`SELECT q.id, q.prompt, q.language_code, q.order_no,
            o.id AS option_id, o.label, o.order_no AS option_order
            FROM comprehension_questions q
            LEFT JOIN question_options o ON o.question_id = q.id
            WHERE q.story_id = ? ORDER BY q.order_no, o.order_no`, [req.params.id], (error, rows) => {
            if (error) return res.status(500).json({ error: 'Could not load quiz questions' });
            const questions = new Map();
            for (const row of rows || []) {
                if (!questions.has(row.id)) questions.set(row.id, {
                    id: row.id, question: row.prompt, language: row.language_code, options: [],
                });
                if (row.option_id != null) questions.get(row.id).options.push({ id: row.option_id, label: row.label });
            }
            res.json([...questions.values()]);
        });
    });
});

app.post('/api/stories/:id/quiz-attempts', authMiddleware, authMiddleware.requirePermission('quiz:submit'), async (req, res) => {
    const answers = req.body.answers;
    if (!Array.isArray(answers) || answers.length === 0 || answers.length > 50) {
        return res.status(400).json({ error: 'Answers must be a non-empty list with at most 50 entries' });
    }
    userCanReadStory(req.user.id, req.params.id, async (storyError, story) => {
        if (storyError) return res.status(500).json({ error: 'Could not validate story access' });
        if (!story) return res.status(404).json({ error: 'Story not found' });
        try {
            const questionRows = await new Promise((resolve, reject) => db.all(`SELECT q.id AS question_id,
                o.id AS option_id, o.is_correct FROM comprehension_questions q
                JOIN question_options o ON o.question_id = q.id
                WHERE q.story_id = ?`, [story.id], (error, rows) => error ? reject(error) : resolve(rows)));
            const allowed = new Map();
            for (const row of questionRows) {
                if (!allowed.has(row.question_id)) allowed.set(row.question_id, new Map());
                allowed.get(row.question_id).set(row.option_id, row.is_correct === 1);
            }
            const normalized = [];
            const seenQuestionIds = new Set();
            for (const answer of answers) {
                const questionId = Number(answer.questionId);
                const optionId = Number(answer.optionId);
                if (seenQuestionIds.has(questionId)) {
                    return res.status(400).json({ error: 'Each quiz question must be answered once.' });
                }
                if (!allowed.has(questionId) || !allowed.get(questionId).has(optionId)) {
                    return res.status(400).json({ error: 'An answer references an invalid question or option' });
                }
                seenQuestionIds.add(questionId);
                normalized.push({ questionId, optionId, correct: allowed.get(questionId).get(optionId) });
            }
            if (seenQuestionIds.size !== allowed.size) {
                return res.status(400).json({ error: 'Answer every question before submitting the quiz.' });
            }
            const correctCount = normalized.filter((answer) => answer.correct).length;
            const attempt = await runDb(`INSERT INTO quiz_attempts
                (user_id, story_id, score, total_questions, completed_at)
                VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)`,
            [req.user.id, story.id, correctCount, normalized.length]);
            for (const answer of normalized) {
                await runDb(`INSERT INTO quiz_answers
                    (attempt_id, question_id, option_id, is_correct) VALUES (?, ?, ?, ?)`,
                [attempt.lastID, answer.questionId, answer.optionId, answer.correct ? 1 : 0]);
            }
            const xpEarned = correctCount > 0 ? Math.max(1, Math.round((correctCount / normalized.length) * 20)) : 0;
            if (xpEarned) {
                await runDb(`INSERT INTO xp_transactions (user_id, source_type, source_id, amount)
                    VALUES (?, 'quiz_completed', ?, ?)`, [req.user.id, attempt.lastID, xpEarned]);
                await runDb('UPDATE users SET xp = xp + ? WHERE id = ?', [xpEarned, req.user.id]);
            }
            await runDb(`INSERT INTO notifications (user_id, type, payload_json) VALUES (?, 'quiz_completed', ?)`,
                [req.user.id, JSON.stringify({ message: `Test tamamlandı: ${correctCount}/${normalized.length}`, attemptId: attempt.lastID, xpEarned })]);
            res.status(201).json({
                attemptId: attempt.lastID,
                score: correctCount,
                total: normalized.length,
                percent: Math.round((correctCount / normalized.length) * 100),
                xpEarned,
            });
        } catch (error) {
            console.error('Quiz submission failed:', error.message);
            res.status(500).json({ error: 'Could not save quiz attempt' });
        }
    });
});

app.get('/api/user/quiz-attempts', authMiddleware, authMiddleware.requirePermission('report:read:own'), (req, res) => {
    db.all(`SELECT qa.id, qa.story_id, s.topic, qa.score, qa.total_questions,
        qa.started_at, qa.completed_at FROM quiz_attempts qa
        JOIN stories s ON s.id = qa.story_id WHERE qa.user_id = ?
        ORDER BY qa.started_at DESC LIMIT 100`, [req.user.id], (error, rows) => {
        if (error) return res.status(500).json({ error: 'Could not load quiz history' });
        res.json(rows || []);
    });
});

app.get('/api/stories/:id/progress', authMiddleware, authMiddleware.requirePermission('progress:manage:own'), (req, res) => {
    userCanReadStory(req.user.id, req.params.id, (storyError, story) => {
        if (storyError) return res.status(500).json({ error: 'Could not validate story access' });
        if (!story) return res.status(404).json({ error: 'Story not found' });
        db.get('SELECT * FROM reading_progress WHERE user_id = ? AND story_id = ?',
            [req.user.id, req.params.id], (error, progress) => {
                if (error) return res.status(500).json({ error: 'Could not load reading progress' });
                res.json(progress || { user_id: req.user.id, story_id: Number(req.params.id), last_position: 0, completed_at: null });
            });
    });
});

app.put('/api/stories/:id/progress', authMiddleware, authMiddleware.requirePermission('progress:manage:own'), (req, res) => {
    const position = Math.max(0, Number.parseInt(req.body.lastPosition, 10) || 0);
    const completed = req.body.completed === true;
    userCanReadStory(req.user.id, req.params.id, (storyError, story) => {
        if (storyError) return res.status(500).json({ error: 'Could not validate story ownership' });
        if (!story) return res.status(404).json({ error: 'Story not found' });
        db.run(`INSERT INTO reading_progress (user_id, story_id, last_position, completed_at)
            VALUES (?, ?, ?, CASE WHEN ? THEN CURRENT_TIMESTAMP ELSE NULL END)
            ON CONFLICT(user_id, story_id) DO UPDATE SET last_position = excluded.last_position,
            completed_at = CASE WHEN ? THEN CURRENT_TIMESTAMP ELSE reading_progress.completed_at END,
            updated_at = CURRENT_TIMESTAMP`,
        [req.user.id, req.params.id, position, completed ? 1 : 0, completed ? 1 : 0], (error) => {
            if (error) return res.status(500).json({ error: 'Could not save reading progress' });
            res.json({ storyId: Number(req.params.id), lastPosition: position, completed });
        });
    });
});

// Delete a story
app.delete('/api/stories/:id', authMiddleware, authMiddleware.requirePermission('story:delete:own'), (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM stories WHERE id = ? AND user_id = ?', [id, req.user.id], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!this.changes) return res.status(404).json({ error: 'Story not found' });
        res.json({ message: 'Story deleted successfully', changes: this.changes });
    });
});

// Toggle Share status of a story
app.patch('/api/stories/:id/share', authMiddleware, authMiddleware.requirePermission('story:share'), (req, res) => {
    const { id } = req.params;
    const { isShared } = req.body;
    if (typeof isShared !== 'boolean') return res.status(400).json({ error: 'isShared must be a boolean' });
    db.run('UPDATE stories SET is_shared = ? WHERE id = ? AND user_id = ?', [isShared ? 1 : 0, id, req.user.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (!this.changes) return res.status(404).json({ error: 'Story not found' });
        const syncShare = isShared
            ? new Promise((resolve, reject) => db.run("INSERT OR IGNORE INTO story_shares (story_id, shared_by, visibility) VALUES (?, ?, 'public')", [id, req.user.id], (error) => error ? reject(error) : resolve()))
            : new Promise((resolve, reject) => db.run('DELETE FROM story_shares WHERE story_id = ? AND shared_by = ?', [id, req.user.id], (error) => error ? reject(error) : resolve()));
        syncShare.then(() => res.json({ message: isShared ? 'Story shared' : 'Story unshared', changes: this.changes }))
            .catch(() => res.status(500).json({ error: 'Could not update story sharing' }));
    });
});

// Fetch Global Leaderboard
app.get('/api/leaderboard', authMiddleware, authMiddleware.requirePermission('leaderboard:read'), (req, res) => {
    db.all(`
        SELECT username, xp, level, streak 
        FROM users 
        ORDER BY xp DESC 
        LIMIT 10
    `, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        const ranks = [
            { min: 0, title: 'Acemi' },
            { min: 100, title: 'Gezgin' },
            { min: 500, title: 'Bilge' },
            { min: 1500, title: 'Üstat' },
            { min: 3000, title: 'Efsane' }
        ];

        const rankedRows = rows.map(u => ({
            ...u,
            rank: [...ranks].reverse().find(r => u.xp >= r.min)?.title || 'Acemi'
        }));

        res.json(rankedRows);
    });
});

// Weekly Performance Report
app.get('/api/user/report', authMiddleware, authMiddleware.requirePermission('report:read:own'), (req, res) => {
    const userId = req.user.id;
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const weekAgoStr = oneWeekAgo.toISOString();

    const count = (sql, params) => new Promise((resolve, reject) => {
        db.get(sql, params, (error, row) => error ? reject(error) : resolve(row?.count || 0));
    });
    const userStats = new Promise((resolve, reject) => {
        db.get('SELECT xp, level, streak FROM users WHERE id = ?', [userId],
            (error, row) => error ? reject(error) : resolve(row || {}));
    });
    Promise.all([
        count('SELECT COUNT(*) AS count FROM stories WHERE user_id = ? AND created_at >= ?', [userId, weekAgoStr]),
        count('SELECT COUNT(*) AS count FROM quiz_attempts WHERE user_id = ? AND completed_at >= ?', [userId, weekAgoStr]),
        userStats
    ]).then(([storiesThisWeek, quizzesThisWeek, user]) => res.json({
        storiesThisWeek, quizzesThisWeek, xp: user.xp || 0, streak: user.streak || 0,
        level: user.level || 1,
        tips: storiesThisWeek < 3 ? ['Bu hafta daha fazla hikâye oluşturmayı dene! Hedef: 3 hikâye.'] : []
    })).catch(() => res.status(500).json({ error: 'Could not load learning report' }));
});

app.get('/api/user/settings', authMiddleware, authMiddleware.requirePermission('profile:read:own'), (req, res) => {
    db.get('SELECT * FROM user_settings WHERE user_id = ?', [req.user.id], (error, settings) => {
        if (error) return res.status(500).json({ error: 'Could not load settings' });
        res.json(settings || { user_id: req.user.id, preferred_level: 'A1', native_language: 'Turkish', notifications_enabled: 1, theme: 'system' });
    });
});

app.patch('/api/user/profile', authMiddleware, authMiddleware.requirePermission('profile:update:own'), (req, res) => {
    const username = typeof req.body.username === 'string' ? req.body.username.trim() : null;
    const avatar = typeof req.body.avatar === 'string' ? req.body.avatar : null;
    if (username !== null && (username.length < 3 || username.length > 32)) {
        return res.status(400).json({ error: 'Username must be between 3 and 32 characters' });
    }
    db.run('UPDATE users SET username = COALESCE(?, username), avatar = COALESCE(?, avatar) WHERE id = ?',
        [username, avatar, req.user.id], function (error) {
            if (error) {
                if (error.message.includes('UNIQUE constraint failed')) return res.status(409).json({ error: 'Username already exists' });
                return res.status(500).json({ error: 'Could not update profile' });
            }
            res.json({ message: 'Profile updated' });
        });
});

app.get('/api/user/bookmarks', authMiddleware, authMiddleware.requirePermission('bookmark:manage:own'), (req, res) => {
    db.all(`SELECT s.*, b.created_at AS bookmarked_at FROM bookmarks b
        JOIN stories s ON s.id = b.story_id WHERE b.user_id = ?
        ORDER BY b.created_at DESC`, [req.user.id], (error, rows) => {
        if (error) return res.status(500).json({ error: 'Could not load bookmarks' });
        res.json(rows || []);
    });
});

app.post('/api/user/bookmarks', authMiddleware, authMiddleware.requirePermission('bookmark:manage:own'), (req, res) => {
    const storyId = Number.parseInt(req.body.storyId, 10);
    if (!Number.isInteger(storyId) || storyId <= 0) return res.status(400).json({ error: 'Valid storyId is required' });
    userCanReadStory(req.user.id, storyId, (storyError, story) => {
        if (storyError) return res.status(500).json({ error: 'Could not validate story access' });
        if (!story) return res.status(404).json({ error: 'Story not found' });
        db.run('INSERT OR IGNORE INTO bookmarks (user_id, story_id) VALUES (?, ?)', [req.user.id, storyId], (error) => {
            if (error) return res.status(500).json({ error: 'Could not save bookmark' });
            res.status(201).json({ storyId, bookmarked: true });
        });
    });
});

app.delete('/api/user/bookmarks/:storyId', authMiddleware, authMiddleware.requirePermission('bookmark:manage:own'), (req, res) => {
    db.run('DELETE FROM bookmarks WHERE user_id = ? AND story_id = ?', [req.user.id, req.params.storyId], function (error) {
        if (error) return res.status(500).json({ error: 'Could not remove bookmark' });
        res.json({ storyId: Number(req.params.storyId), bookmarked: false, changes: this.changes });
    });
});

app.get('/api/stories/:id/comments', authMiddleware, authMiddleware.requirePermission('story:read:public'), (req, res) => {
    userCanReadStory(req.user.id, req.params.id, (storyError, story) => {
        if (storyError) return res.status(500).json({ error: 'Could not validate story access' });
        if (!story) return res.status(404).json({ error: 'Story not found' });
        db.all(`SELECT c.id, c.story_id, c.user_id, c.body, c.created_at, u.username
            FROM story_comments c JOIN users u ON u.id = c.user_id
            WHERE c.story_id = ? AND c.status = 'visible' ORDER BY c.created_at ASC`,
        [req.params.id], (error, rows) => {
            if (error) return res.status(500).json({ error: 'Could not load comments' });
            res.json(rows || []);
        });
    });
});

app.post('/api/stories/:id/comments', authMiddleware, authMiddleware.requirePermission('comment:create'), (req, res) => {
    const body = typeof req.body.body === 'string' ? req.body.body.trim() : '';
    if (body.length < 1 || body.length > 2000) return res.status(400).json({ error: 'Comment must be between 1 and 2000 characters' });
    userCanReadStory(req.user.id, req.params.id, (storyError, story) => {
        if (storyError) return res.status(500).json({ error: 'Could not validate story access' });
        if (!story || (!story.is_shared && story.user_id !== req.user.id)) return res.status(404).json({ error: 'Story not found' });
        db.run('INSERT INTO story_comments (story_id, user_id, body) VALUES (?, ?, ?)',
            [story.id, req.user.id, body], function (error) {
                if (error) return res.status(500).json({ error: 'Could not save comment' });
                res.status(201).json({ id: this.lastID, story_id: story.id, user_id: req.user.id, body, created_at: new Date().toISOString() });
            });
    });
});

app.patch('/api/comments/:id/moderation', authMiddleware, authMiddleware.requirePermission('comment:moderate'), (req, res) => {
    const status = req.body.status;
    if (!['visible', 'hidden'].includes(status)) return res.status(400).json({ error: 'Status must be visible or hidden' });
    db.run('UPDATE story_comments SET status = ? WHERE id = ?', [status, req.params.id], function (error) {
        if (error) return res.status(500).json({ error: 'Could not moderate comment' });
        if (!this.changes) return res.status(404).json({ error: 'Comment not found' });
        res.json({ id: Number(req.params.id), status });
    });
});

app.get('/api/user/notifications', authMiddleware, authMiddleware.requirePermission('notification:read:own'), (req, res) => {
    db.all('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 100',
        [req.user.id], (error, rows) => {
            if (error) return res.status(500).json({ error: 'Could not load notifications' });
            res.json(rows || []);
        });
});

app.patch('/api/user/notifications/:id/read', authMiddleware, authMiddleware.requirePermission('notification:read:own'), (req, res) => {
    db.run('UPDATE notifications SET read_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
        [req.params.id, req.user.id], function (error) {
            if (error) return res.status(500).json({ error: 'Could not update notification' });
            res.json({ id: Number(req.params.id), read: this.changes > 0 });
        });
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.get('/api/admin/users', authMiddleware, authMiddleware.requirePermission('user:read'), (req, res) => {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const search = `%${String(req.query.search || '').trim().slice(0, 80)}%`;
    db.all(`SELECT u.id, u.username, u.email, u.created_at,
        GROUP_CONCAT(r.code, ',') AS roles
        FROM users u LEFT JOIN user_roles ur ON ur.user_id = u.id
        LEFT JOIN roles r ON r.id = ur.role_id
        WHERE u.id > 0 AND (u.username LIKE ? OR u.email LIKE ?)
        GROUP BY u.id ORDER BY u.created_at DESC LIMIT ? OFFSET ?`,
    [search, search, limit, (page - 1) * limit], (error, rows) => {
        if (error) return res.status(500).json({ error: 'Could not load users' });
        res.json({ page, limit, users: rows || [] });
    });
});

app.get('/api/admin/roles', authMiddleware, authMiddleware.requirePermission('role:read'), (req, res) => {
    db.all(`SELECT r.id, r.code, r.name, r.description,
        GROUP_CONCAT(p.code, ',') AS permissions
        FROM roles r LEFT JOIN role_permissions rp ON rp.role_id = r.id
        LEFT JOIN permissions p ON p.id = rp.permission_id
        GROUP BY r.id ORDER BY r.id`, [], (error, rows) => {
        if (error) return res.status(500).json({ error: 'Could not load roles' });
        res.json((rows || []).map((row) => ({
            ...row,
            permissions: row.permissions ? row.permissions.split(',') : [],
        })));
    });
});

app.put('/api/admin/users/:id/roles', authMiddleware, authMiddleware.requirePermission('role:assign'), (req, res) => {
    const userId = Number.parseInt(req.params.id, 10);
    const roleCodes = [...new Set(Array.isArray(req.body.roleCodes) ? req.body.roleCodes : [])];
    if (!Number.isInteger(userId) || userId <= 0 || roleCodes.length === 0 ||
        roleCodes.some((code) => typeof code !== 'string')) {
        return res.status(400).json({ error: 'A valid user id and at least one role code are required' });
    }

    const placeholders = roleCodes.map(() => '?').join(',');
    db.all(`SELECT id, code FROM roles WHERE code IN (${placeholders})`, roleCodes, (roleError, roles) => {
        if (roleError) return res.status(500).json({ error: 'Could not validate roles' });
        if (!roles || roles.length !== roleCodes.length) return res.status(400).json({ error: 'One or more roles do not exist' });
        if (req.user.id === userId && !roleCodes.includes('admin')) {
            return res.status(409).json({ error: 'You cannot remove your own admin role' });
        }
        db.get('SELECT id FROM users WHERE id = ? AND id > 0', [userId], (userError, user) => {
            if (userError) return res.status(500).json({ error: 'Could not validate user' });
            if (!user) return res.status(404).json({ error: 'User not found' });

            db.run('BEGIN IMMEDIATE', (beginError) => {
                if (beginError) return res.status(500).json({ error: 'Could not begin role update' });
                db.run('DELETE FROM user_roles WHERE user_id = ?', [userId], (deleteError) => {
                    if (deleteError) {
                        return db.run('ROLLBACK', () => res.status(500).json({ error: 'Could not update roles' }));
                    }
                    const assignNext = (index) => {
                        if (index === roles.length) {
                            return db.run('COMMIT', (commitError) => {
                                if (commitError) return res.status(500).json({ error: 'Could not save roles' });
                                res.json({ userId, roles: roles.map((role) => role.code) });
                            });
                        }
                        db.run(`INSERT INTO user_roles (user_id, role_id, assigned_by) VALUES (?, ?, ?)`,
                            [userId, roles[index].id, req.user.id], (insertError) => {
                                if (insertError) {
                                    return db.run('ROLLBACK', () => res.status(500).json({ error: 'Could not update roles' }));
                                }
                                assignNext(index + 1);
                            });
                    };
                    assignNext(0);
                });
            });
        });
    });
});

db.ready.then(() => {
    // The mobile app excludes vocabulary; existing legacy rows remain untouched.
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server is ready on port ${PORT}`);
    });
}).catch((error) => {
    console.error('Database initialization failed:', error.message);
    process.exitCode = 1;
});

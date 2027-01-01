// Application notifications are best effort after the learning action is saved.
async function createLearningNotification(runDb, userId, type, payload, referenceKey) {
    try {
        const isPostgres = runDb.dialect === 'postgres';
        const referenceLookup = isPostgres
            ? 'payload_json::jsonb ->> ?'
            : 'json_extract(payload_json, ?)';
        const referencePath = isPostgres ? referenceKey : `$.${referenceKey}`;
        await runDb(`INSERT INTO notifications (user_id, type, payload_json)
            SELECT ?, ?, ?
            WHERE COALESCE((SELECT notifications_enabled FROM user_settings WHERE user_id = ?), 1) = 1
            AND NOT EXISTS (
                SELECT 1 FROM notifications
                WHERE user_id = ? AND type = ?
                AND ${referenceLookup} = ?
            )`, [userId, type, JSON.stringify(payload), userId, userId, type,
            referencePath, isPostgres ? String(payload[referenceKey]) : payload[referenceKey]]);
    } catch (error) {
        console.error('Learning notification could not be saved:', error.message);
    }
}

module.exports = { createLearningNotification };

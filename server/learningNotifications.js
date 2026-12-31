// Application notifications are best effort after the learning action is saved.
async function createLearningNotification(runDb, userId, type, payload, referenceKey) {
    try {
        await runDb(`INSERT INTO notifications (user_id, type, payload_json)
            SELECT ?, ?, ?
            WHERE COALESCE((SELECT notifications_enabled FROM user_settings WHERE user_id = ?), 1) = 1
            AND NOT EXISTS (
                SELECT 1 FROM notifications
                WHERE user_id = ? AND type = ?
                AND json_extract(payload_json, ?) = ?
            )`, [userId, type, JSON.stringify(payload), userId, userId, type,
            `$.${referenceKey}`, payload[referenceKey]]);
    } catch (error) {
        console.error('Learning notification could not be saved:', error.message);
    }
}

module.exports = { createLearningNotification };

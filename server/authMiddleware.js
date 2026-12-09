const jwt = require('jsonwebtoken');
const db = require('./db');

function authMiddleware(req, res, next) {
    const authorization = req.header('Authorization') || '';
    const token = authorization.startsWith('Bearer ')
        ? authorization.substring('Bearer '.length)
        : null;

    if (!token) {
        return res.status(401).json({ error: 'No token, authorization denied' });
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');
        next();
    } catch (_) {
        return res.status(401).json({ error: 'Token is not valid' });
    }
}

authMiddleware.requirePermission = (permissionCode) => (req, res, next) => {
    if (!req.user?.id) {
        return res.status(401).json({ error: 'Authentication required' });
    }

    db.get(`SELECT 1 AS allowed
        FROM user_roles ur
        JOIN role_permissions rp ON rp.role_id = ur.role_id
        JOIN permissions p ON p.id = rp.permission_id
        WHERE ur.user_id = ? AND p.code = ?
        LIMIT 1`, [req.user.id, permissionCode], (error, row) => {
        if (error) {
            console.error('Permission lookup failed:', error.message);
            return res.status(500).json({ error: 'Authorization check failed' });
        }
        if (!row) {
            return res.status(403).json({ error: 'Forbidden', permission: permissionCode });
        }
        next();
    });
};

module.exports = authMiddleware;

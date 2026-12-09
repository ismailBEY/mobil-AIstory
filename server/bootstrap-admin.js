require('dotenv').config();
const db = require('./db');

const email = (process.argv[2] || process.env.BOOTSTRAP_ADMIN_EMAIL || '').trim().toLowerCase();
if (!email) {
    console.error('Usage: npm run bootstrap:admin -- <registered-admin-email>');
    process.exitCode = 1;
} else {
    db.ready.then(() => {
        db.get('SELECT id, username FROM users WHERE email = ?', [email.trim().toLowerCase()], (error, user) => {
            if (error) {
                console.error('Could not find account:', error.message);
                process.exitCode = 1;
                return db.close();
            }
            if (!user) {
                console.error('Create the account first, then bootstrap its admin role.');
                process.exitCode = 1;
                return db.close();
            }
            db.run(`INSERT OR IGNORE INTO user_roles (user_id, role_id)
                SELECT ?, id FROM roles WHERE code = 'admin'`, [user.id], (insertError) => {
                if (insertError) {
                    console.error('Could not assign admin role:', insertError.message);
                    process.exitCode = 1;
                } else {
                    db.run(`DELETE FROM user_roles WHERE user_id = ? AND role_id =
                        (SELECT id FROM roles WHERE code = 'learner')`, [user.id], (deleteError) => {
                        if (deleteError) {
                            console.error('Admin assigned, but learner role cleanup failed:', deleteError.message);
                            process.exitCode = 1;
                        } else {
                            console.log(`Admin role assigned to ${user.username}.`);
                        }
                        db.close();
                    });
                    return;
                }
                db.close();
            });
        });
    }).catch((error) => {
        console.error('Database initialization failed:', error.message);
        process.exitCode = 1;
        db.close();
    });
}

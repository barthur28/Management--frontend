const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcrypt');

const dbPath = path.resolve(__dirname, '../database/database.sqlite');
const schemaPath = path.resolve(__dirname, '../database/schema.sql');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to SQLite database.');
        
        // Load schema and execute
        const schema = fs.readFileSync(schemaPath, 'utf8');
        db.exec(schema, async (err) => {
            if (err) {
                console.error('Error executing schema:', err.message);
            } else {
                console.log('Database tables verified/created successfully.');
                
                // Seed Admin if not exists
                db.get("SELECT * FROM users WHERE username = 'admin'", async (err, row) => {
                    if (!row) {
                        const hash = await bcrypt.hash('admin123', 10);
                        db.run("INSERT INTO users (username, password, role) VALUES (?, ?, ?)", ['admin', hash, 'admin']);
                        console.log('Seeded default admin user (admin/admin123)');
                    }
                });

                // Seed some initial data for history if empty
                db.get("SELECT COUNT(*) as count FROM history", (err, row) => {
                    if (row && row.count === 0) {
                        db.run("INSERT INTO history (content) VALUES ('Welcome to the official history of our institution. Edit this from the admin panel.')");
                    }
                });
            }
        });
    }
});

module.exports = db;

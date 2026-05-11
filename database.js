const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'enrollments.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err);
    } else {
        console.log('Database connected.');
        db.run(`CREATE TABLE IF NOT EXISTS enrollments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            city TEXT NOT NULL,
            college TEXT NOT NULL,
            course TEXT NOT NULL,
            percentage REAL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) {
                console.error('Error creating table', err);
            } else {
                // Seed database if empty
                db.get("SELECT count(*) as count FROM enrollments", (err, row) => {
                    if (row && row.count === 0) {
                        const stmt = db.prepare("INSERT INTO enrollments (name, city, college, course) VALUES (?, ?, ?, ?)");
                        stmt.run("Rahul", "Indore", "Indore Institute of Tech", "B.Tech");
                        stmt.run("Priya", "Bhopal", "Bhopal Excellence College", "BBA");
                        stmt.run("Aman", "Gwalior", "Gwalior Global University", "B.Com");
                        stmt.finalize();
                        console.log("Database seeded with initial data.");
                    }
                });
            }
        });
    }
});

module.exports = db;

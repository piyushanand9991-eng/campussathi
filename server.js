const express = require('express');
const path = require('path');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname)));

// API to get recent enrollments
app.get('/api/recent-enrollments', (req, res) => {
    const query = `SELECT * FROM enrollments ORDER BY timestamp DESC LIMIT 5`;
    db.all(query, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ data: rows });
    });
});

// API to submit enrollment
app.post('/api/enroll', (req, res) => {
    const { name, city, college, course, percentage } = req.body;
    if (!name || !city || !college || !course) {
        res.status(400).json({ error: 'Please provide all required fields.' });
        return;
    }

    const query = `INSERT INTO enrollments (name, city, college, course, percentage) VALUES (?, ?, ?, ?, ?)`;
    const params = [name, city, college, course, percentage || null];
    
    db.run(query, params, function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({
            message: 'Enrollment successful!',
            id: this.lastID,
            name, city, college, course
        });
    });
});

// API for AI Chat Counseling (Mock)
app.post('/api/chat', (req, res) => {
    const { message } = req.body;
    if (!message) {
        return res.status(400).json({ error: 'Message is required' });
    }

    const msgLower = message.toLowerCase();
    let reply = "I'm a simulated AI counselor. How can I help you with your college admissions, streams, or skills today?";

    if (msgLower.includes('science') || msgLower.includes('pcm') || msgLower.includes('pcb')) {
        reply = "For Science students, great career options include B.Tech (Engineering), B.Sc (Nursing/Research), or B.Arch. You should build strong analytical and coding skills if you aim for tech roles!";
    } else if (msgLower.includes('commerce') || msgLower.includes('business')) {
        reply = "Commerce opens doors to B.Com, BBA, CA, or CS. Developing skills in finance, accounting software, and communication will put you ahead.";
    } else if (msgLower.includes('arts') || msgLower.includes('humanities')) {
        reply = "Arts stream is incredibly diverse! You can pursue B.A., Journalism, Law (BA LLB), or Fine Arts. Skills in writing, design, and public speaking are highly valued here.";
    } else if (msgLower.includes('hostel') || msgLower.includes('accommodation') || msgLower.includes('stay')) {
        reply = "We offer verified hostel and PG accommodation support near top colleges. Our team will help you find a safe and affordable place once your admission is confirmed.";
    } else if (msgLower.includes('community') || msgLower.includes('skill')) {
        reply = "Joining our student community gives you access to hackathons, webinars, and skill-building sessions for coding, design, leadership, and more!";
    } else if (msgLower.includes('college') || msgLower.includes('admission')) {
        reply = "We partner with top private colleges in MP like Indore Institute of Tech and Bhopal Excellence College. Have you filled out our enrollment form yet?";
    }

    // Simulate network delay
    setTimeout(() => {
        res.json({ reply });
    }, 1000);
});

// API for Admin to get all enrollments
app.get('/api/admin/enrollments', (req, res) => {
    const adminPassword = req.headers['x-admin-password'];
    
    // Simple hardcoded password check
    if (adminPassword !== 'admin123') {
        return res.status(401).json({ error: 'Unauthorized: Incorrect password' });
    }

    const query = `SELECT * FROM enrollments ORDER BY timestamp DESC`;
    db.all(query, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ data: rows });
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

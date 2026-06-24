const express = require('express');
const router = express.Router();
const db = require('../db');

// History Endpoint
router.get('/history', (req, res) => {
    db.get(`SELECT content FROM history LIMIT 1`, [], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row || { content: '' });
    });
});

router.put('/history', (req, res) => {
    const { content } = req.body;
    // Assuming single row logic
    db.run(`UPDATE history SET content=?`, [content], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ updated: this.changes });
    });
});

// Stats Endpoint
router.get('/stats', (req, res) => {
    let stats = { students: 0, staff: 0, events: 0 };
    db.get("SELECT COUNT(*) as count FROM students", (err, row) => {
        if (row) stats.students = row.count;
        db.get("SELECT COUNT(*) as count FROM staff", (err, row) => {
            if (row) stats.staff = row.count;
            db.get("SELECT COUNT(*) as count FROM events", (err, row) => {
                if (row) stats.events = row.count;
                res.json(stats);
            });
        });
    });
});

module.exports = router;

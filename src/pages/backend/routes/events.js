const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
    db.all(`SELECT * FROM events ORDER BY event_date ASC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

router.post('/', (req, res) => {
    const { title, description, event_date } = req.body;
    db.run(
        `INSERT INTO events (title, description, event_date) VALUES (?, ?, ?)`,
        [title, description, event_date],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ id: this.lastID, title, event_date });
        }
    );
});

router.delete('/:id', (req, res) => {
    db.run(`DELETE FROM events WHERE id = ?`, [req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ deleted: this.changes });
    });
});

module.exports = router;

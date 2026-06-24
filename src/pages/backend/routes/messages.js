const express = require('express');
const router = express.Router();
const db = require('../db');

// Messages
router.get('/', (req, res) => {
    db.all(`SELECT * FROM messages ORDER BY submitted_at DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

router.post('/', (req, res) => {
    const { name, email, message } = req.body;
    db.run(
        `INSERT INTO messages (name, email, message) VALUES (?, ?, ?)`,
        [name, email, message],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ id: this.lastID, name, email });
        }
    );
});

router.delete('/:id', (req, res) => {
    db.run(`DELETE FROM messages WHERE id = ?`, [req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ deleted: this.changes });
    });
});

module.exports = router;

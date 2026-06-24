const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all staff
router.get('/', (req, res) => {
    db.all('SELECT * FROM staff', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Add staff
router.post('/', (req, res) => {
    const { name, role, subject, contact } = req.body;
    db.run(
        'INSERT INTO staff (name, role, subject, contact) VALUES (?, ?, ?, ?)',
        [name, role, subject, contact],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ id: this.lastID, name, role, subject });
        }
    );
});

// Update staff
router.put('/:id', (req, res) => {
    const { name, role, subject, contact } = req.body;
    db.run(
        'UPDATE staff SET name=?, role=?, subject=?, contact=? WHERE id=?',
        [name, role, subject, contact, req.params.id],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ updated: this.changes });
        }
    );
});

// Delete staff
router.delete('/:id', (req, res) => {
    db.run('DELETE FROM staff WHERE id = ?', [req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ deleted: this.changes });
    });
});

module.exports = router;

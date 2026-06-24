const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all students
router.get('/', (req, res) => {
    db.all('SELECT * FROM students', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Add new student
router.post('/', (req, res) => {
    const { first_name, last_name, class_name, parent_name, parent_contact } = req.body;
    db.run(
        'INSERT INTO students (first_name, last_name, class, parent_name, parent_contact) VALUES (?, ?, ?, ?, ?)',
        [first_name, last_name, class_name, parent_name, parent_contact],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ id: this.lastID, first_name, last_name, class: class_name });
        }
    );
});

// Update student
router.put('/:id', (req, res) => {
    const { first_name, last_name, class_name, parent_name, parent_contact } = req.body;
    db.run(
        'UPDATE students SET first_name=?, last_name=?, class=?, parent_name=?, parent_contact=? WHERE id=?',
        [first_name, last_name, class_name, parent_name, parent_contact, req.params.id],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ updated: this.changes });
        }
    );
});

// Delete student
router.delete('/:id', (req, res) => {
    db.run('DELETE FROM students WHERE id = ?', [req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ deleted: this.changes });
    });
});

module.exports = router;

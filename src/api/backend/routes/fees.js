const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all fees mapped with student details
router.get('/', (req, res) => {
    db.all(`
        SELECT f.id, f.student_id, s.first_name, s.last_name, s.class, 
               f.total_amount, f.amount_paid, f.status, f.updated_at
        FROM fees f 
        JOIN students s ON f.student_id = s.id
    `, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Initialize fee for student
router.post('/', (req, res) => {
    const { student_id, total_amount } = req.body;
    db.run(
        'INSERT INTO fees (student_id, total_amount) VALUES (?, ?)',
        [student_id, total_amount],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ id: this.lastID, student_id, total_amount, amount_paid: 0 });
        }
    );
});

// Make a payment (adds to amount_paid)
router.post('/:id/pay', (req, res) => {
    const { payment_amount } = req.body;
    db.run(
        'UPDATE fees SET amount_paid = amount_paid + ? WHERE id = ?',
        [payment_amount, req.params.id],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ updated: this.changes, message: 'Payment recorded' });
        }
    );
});

module.exports = router;

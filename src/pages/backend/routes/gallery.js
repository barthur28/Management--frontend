const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
    db.all(`SELECT * FROM gallery ORDER BY uploaded_at DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

router.post('/', (req, res) => {
    const { image_url, caption } = req.body;
    db.run(
        `INSERT INTO gallery (image_url, caption) VALUES (?, ?)`,
        [image_url, caption],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ id: this.lastID, image_url, caption });
        }
    );
});

router.delete('/:id', (req, res) => {
    db.run(`DELETE FROM gallery WHERE id = ?`, [req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ deleted: this.changes });
    });
});

module.exports = router;

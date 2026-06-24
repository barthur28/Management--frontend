const express = require('express');
const router = express.Router();
const db = require('../db');

// Build generic generic route structure template
const createCrudRoutes = (tableName, fields) => {
    // GET
    router.get('/', (req, res) => {
        db.all(`SELECT * FROM ${tableName}`, [], (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        });
    });

    // POST
    router.post('/', (req, res) => {
        const values = fields.map(f => req.body[f]);
        const placeholders = fields.map(() => '?').join(', ');
        db.run(
            `INSERT INTO ${tableName} (${fields.join(', ')}) VALUES (${placeholders})`,
            values,
            function (err) {
                if (err) return res.status(500).json({ error: err.message });
                res.status(201).json({ id: this.lastID, ...req.body });
            }
        );
    });

    // DELETE
    router.delete('/:id', (req, res) => {
        db.run(`DELETE FROM ${tableName} WHERE id = ?`, [req.params.id], function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ deleted: this.changes });
        });
    });
};

createCrudRoutes('programs', ['name', 'description', 'duration']);
module.exports = router;

const express = require('express');
const { readDB, writeDB, generateId } = require('../db');

const router = express.Router();

// GET /api/clubs — list all clubs
router.get('/', (req, res) => {
    const { status } = req.query;
    let clubs = readDB('clubs');
    if (status) {
        clubs = clubs.filter(c => c.status === status);
    }
    res.json(clubs);
});

// GET /api/clubs/:id
router.get('/:id', (req, res) => {
    const clubs = readDB('clubs');
    const club = clubs.find(c => c.id === req.params.id);
    if (!club) return res.status(404).json({ error: 'Club not found' });
    res.json(club);
});

// PUT /api/clubs/:id/approve
router.put('/:id/approve', (req, res) => {
    const clubs = readDB('clubs');
    const index = clubs.findIndex(c => c.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Club not found' });

    clubs[index].status = 'approved';
    clubs[index].approvedAt = new Date().toISOString();
    writeDB('clubs', clubs);
    res.json(clubs[index]);
});

// PUT /api/clubs/:id/reject
router.put('/:id/reject', (req, res) => {
    const clubs = readDB('clubs');
    const index = clubs.findIndex(c => c.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Club not found' });

    clubs[index].status = 'rejected';
    clubs[index].rejectedAt = new Date().toISOString();
    writeDB('clubs', clubs);
    res.json(clubs[index]);
});

module.exports = router;

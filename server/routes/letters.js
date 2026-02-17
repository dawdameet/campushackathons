const express = require('express');
const { readDB, writeDB, generateId } = require('../db');

const router = express.Router();

// GET /api/letters?userId=
router.get('/', (req, res) => {
    const { userId } = req.query;
    let letters = readDB('letters');
    if (userId) {
        letters = letters.filter(l => l.userId === userId);
    }
    letters.sort((a, b) => new Date(b.generatedAt) - new Date(a.generatedAt));
    res.json(letters);
});

// POST /api/letters — manually generate letter
router.post('/', (req, res) => {
    const { eventId, userId, userName, sapId, eventTitle, clubName, dateStart, dateEnd } = req.body;

    const letter = {
        id: generateId(),
        eventId,
        eventTitle: eventTitle || '',
        clubName: clubName || '',
        userId,
        userName: userName || '',
        sapId: sapId || '',
        dateStart,
        dateEnd,
        status: 'active',
        generatedAt: new Date().toISOString(),
    };

    const letters = readDB('letters');
    letters.push(letter);
    writeDB('letters', letters);

    res.status(201).json(letter);
});

// PUT /api/letters/:id/revoke
router.put('/:id/revoke', (req, res) => {
    const letters = readDB('letters');
    const index = letters.findIndex(l => l.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Letter not found' });

    letters[index].status = 'revoked';
    letters[index].revokedAt = new Date().toISOString();
    writeDB('letters', letters);
    res.json(letters[index]);
});

module.exports = router;

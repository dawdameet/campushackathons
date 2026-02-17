const express = require('express');
const { readDB, writeDB, generateId } = require('../db');

const router = express.Router();

// GET /api/events — list all events with optional filters
router.get('/', (req, res) => {
    const { category, search, type, upcoming } = req.query;
    let events = readDB('events');

    if (category) {
        events = events.filter(e => e.category.toLowerCase() === category.toLowerCase());
    }
    if (type) {
        events = events.filter(e => e.type.toLowerCase() === type.toLowerCase());
    }
    if (search) {
        const s = search.toLowerCase();
        events = events.filter(e =>
            e.title.toLowerCase().includes(s) ||
            e.description.toLowerCase().includes(s) ||
            e.clubName.toLowerCase().includes(s)
        );
    }
    if (upcoming === 'true') {
        const now = new Date().toISOString();
        events = events.filter(e => e.dateStart >= now);
    }

    // Sort by date (soonest first)
    events.sort((a, b) => new Date(a.dateStart) - new Date(b.dateStart));

    res.json(events);
});

// GET /api/events/:id
router.get('/:id', (req, res) => {
    const events = readDB('events');
    const event = events.find(e => e.id === req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    res.json(event);
});

// POST /api/events — create event (club only)
router.post('/', (req, res) => {
    const {
        clubId, clubName, title, type, description,
        dateStart, dateEnd, venue, requirements,
        approvalMode, teamRules, category, image,
        maxParticipants
    } = req.body;

    if (!title || !dateStart || !venue) {
        return res.status(400).json({ error: 'Title, date, and venue are required' });
    }

    const event = {
        id: generateId(),
        clubId: clubId || '',
        clubName: clubName || '',
        title,
        type: type || 'Non-Technical',
        description: description || '',
        dateStart,
        dateEnd: dateEnd || dateStart,
        venue,
        requirements: requirements || [],
        approvalMode: approvalMode || 'auto',
        teamRules: teamRules || { enabled: false, minSize: 1, maxSize: 1 },
        category: category || 'Technical',
        image: image || '',
        maxParticipants: maxParticipants || 100,
        currentParticipants: 0,
        createdAt: new Date().toISOString(),
    };

    const events = readDB('events');
    events.push(event);
    writeDB('events', events);

    res.status(201).json(event);
});

// PUT /api/events/:id
router.put('/:id', (req, res) => {
    const events = readDB('events');
    const index = events.findIndex(e => e.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Event not found' });

    events[index] = { ...events[index], ...req.body, id: req.params.id };
    writeDB('events', events);
    res.json(events[index]);
});

// DELETE /api/events/:id
router.delete('/:id', (req, res) => {
    let events = readDB('events');
    const index = events.findIndex(e => e.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Event not found' });

    events.splice(index, 1);
    writeDB('events', events);
    res.json({ message: 'Event deleted' });
});

module.exports = router;

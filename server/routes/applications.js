const express = require('express');
const { readDB, writeDB, generateId } = require('../db');

const router = express.Router();

// POST /api/applications — student applies to event
router.post('/', (req, res) => {
    const { eventId, userId, userName, sapId, documents, teamId, teamMembers } = req.body;

    if (!eventId || !userId) {
        return res.status(400).json({ error: 'eventId and userId are required' });
    }

    const events = readDB('events');
    const event = events.find(e => e.id === eventId);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    // Check if already applied
    const applications = readDB('applications');
    if (applications.find(a => a.eventId === eventId && a.userId === userId)) {
        return res.status(409).json({ error: 'Already applied to this event' });
    }

    // Determine status based on requirements
    const hasRequirements = event.requirements && event.requirements.length > 0;
    const status = hasRequirements ? 'pending' : 'accepted';

    const application = {
        id: generateId(),
        eventId,
        eventTitle: event.title,
        clubName: event.clubName,
        userId,
        userName: userName || '',
        sapId: sapId || '',
        documents: documents || [],
        teamId: teamId || null,
        teamMembers: teamMembers || [],
        status,
        appliedAt: new Date().toISOString(),
        reviewedAt: null,
    };

    applications.push(application);
    writeDB('applications', applications);

    // Update participant count if auto-accepted
    if (status === 'accepted') {
        const idx = events.findIndex(e => e.id === eventId);
        events[idx].currentParticipants = (events[idx].currentParticipants || 0) + 1;
        writeDB('events', events);

        // Auto-generate attendance letter for accepted
        const letters = readDB('letters');
        const letter = {
            id: generateId(),
            eventId,
            eventTitle: event.title,
            clubName: event.clubName,
            userId,
            userName: userName || '',
            sapId: sapId || '',
            dateStart: event.dateStart,
            dateEnd: event.dateEnd,
            status: 'active',
            generatedAt: new Date().toISOString(),
        };
        letters.push(letter);
        writeDB('letters', letters);
    }

    res.status(201).json(application);
});

// GET /api/applications?userId= or ?eventId=
router.get('/', (req, res) => {
    const { userId, eventId, status } = req.query;
    let applications = readDB('applications');

    if (userId) {
        applications = applications.filter(a => a.userId === userId);
    }
    if (eventId) {
        applications = applications.filter(a => a.eventId === eventId);
    }
    if (status) {
        applications = applications.filter(a => a.status === status);
    }

    applications.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
    res.json(applications);
});

// PUT /api/applications/:id — approve or reject
router.put('/:id', (req, res) => {
    const { status } = req.body; // 'accepted' or 'rejected'
    if (!['accepted', 'rejected'].includes(status)) {
        return res.status(400).json({ error: 'Status must be "accepted" or "rejected"' });
    }

    const applications = readDB('applications');
    const index = applications.findIndex(a => a.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Application not found' });

    applications[index].status = status;
    applications[index].reviewedAt = new Date().toISOString();
    writeDB('applications', applications);

    // If accepted, generate attendance letter & update count
    if (status === 'accepted') {
        const app = applications[index];
        const events = readDB('events');
        const evtIdx = events.findIndex(e => e.id === app.eventId);
        if (evtIdx !== -1) {
            events[evtIdx].currentParticipants = (events[evtIdx].currentParticipants || 0) + 1;
            writeDB('events', events);

            const letters = readDB('letters');
            const letter = {
                id: generateId(),
                eventId: app.eventId,
                eventTitle: app.eventTitle,
                clubName: app.clubName,
                userId: app.userId,
                userName: app.userName,
                sapId: app.sapId,
                dateStart: events[evtIdx].dateStart,
                dateEnd: events[evtIdx].dateEnd,
                status: 'active',
                generatedAt: new Date().toISOString(),
            };
            letters.push(letter);
            writeDB('letters', letters);
        }
    }

    res.json(applications[index]);
});

module.exports = router;

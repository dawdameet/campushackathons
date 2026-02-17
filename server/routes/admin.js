const express = require('express');
const { readDB, writeDB } = require('../db');

const router = express.Router();

// GET /api/admin/students — all students with absence data
router.get('/students', (req, res) => {
    const users = readDB('users');
    const absences = readDB('absences');
    const letters = readDB('letters');

    const students = users
        .filter(u => u.role === 'student')
        .map(u => {
            const absenceRecord = absences.find(a => a.userId === u.id);
            const studentLetters = letters.filter(l => l.userId === u.id);
            return {
                id: u.id,
                name: u.name,
                email: u.email,
                sapId: u.sapId,
                collegeId: u.collegeId,
                missedCount: absenceRecord ? absenceRecord.missedCount : 0,
                totalLetters: studentLetters.length,
                activeLetters: studentLetters.filter(l => l.status === 'active').length,
                revokedLetters: studentLetters.filter(l => l.status === 'revoked').length,
            };
        });

    res.json(students);
});

// PUT /api/admin/mark-absence — mark a student as no-show
router.put('/mark-absence', (req, res) => {
    const { userId, eventId } = req.body;
    if (!userId) return res.status(400).json({ error: 'userId required' });

    const absences = readDB('absences');
    let record = absences.find(a => a.userId === userId);

    if (record) {
        record.missedCount += 1;
        record.events = record.events || [];
        record.events.push(eventId);
    } else {
        record = { userId, missedCount: 1, events: [eventId] };
        absences.push(record);
    }

    writeDB('absences', absences);
    res.json(record);
});

// PUT /api/admin/revoke-letters — bulk revoke for students exceeding threshold
router.put('/revoke-letters', (req, res) => {
    const { threshold } = req.body; // e.g. 3
    if (!threshold) return res.status(400).json({ error: 'threshold required' });

    const absences = readDB('absences');
    const letters = readDB('letters');
    let revokedCount = 0;

    absences.forEach(record => {
        if (record.missedCount >= threshold) {
            letters.forEach(l => {
                if (l.userId === record.userId && l.status === 'active') {
                    l.status = 'revoked';
                    l.revokedAt = new Date().toISOString();
                    l.revokeReason = 'Exceeded absence threshold';
                    revokedCount++;
                }
            });
        }
    });

    writeDB('letters', letters);
    res.json({ message: `Revoked ${revokedCount} letters`, revokedCount });
});

// GET /api/admin/stats
router.get('/stats', (req, res) => {
    const users = readDB('users');
    const events = readDB('events');
    const clubs = readDB('clubs');
    const applications = readDB('applications');

    res.json({
        totalStudents: users.filter(u => u.role === 'student').length,
        totalEvents: events.length,
        totalClubs: clubs.length,
        pendingClubs: clubs.filter(c => c.status === 'pending').length,
        totalApplications: applications.length,
        pendingApplications: applications.filter(a => a.status === 'pending').length,
    });
});

module.exports = router;

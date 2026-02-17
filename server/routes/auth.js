const express = require('express');
const { readDB, writeDB, generateId } = require('../db');

const router = express.Router();

// POST /api/auth/register
router.post('/register', (req, res) => {
    const { name, email, password, role, sapId, collegeId, clubName, leadSapIds, logo } = req.body;

    if (!email || !password || !role) {
        return res.status(400).json({ error: 'Email, password, and role are required' });
    }

    const users = readDB('users');

    // Check if email already exists
    if (users.find(u => u.email === email)) {
        return res.status(409).json({ error: 'Email already registered' });
    }

    if (role === 'student') {
        if (!name || !sapId || !collegeId) {
            return res.status(400).json({ error: 'Name, SAP ID, and College ID are required for students' });
        }
        const user = {
            id: generateId(),
            name,
            email,
            password,
            role: 'student',
            sapId,
            collegeId,
            createdAt: new Date().toISOString(),
        };
        users.push(user);
        writeDB('users', users);
        const { password: _, ...safeUser } = user;
        return res.status(201).json(safeUser);
    }

    if (role === 'club') {
        if (!clubName || !collegeId) {
            return res.status(400).json({ error: 'Club name and College ID are required' });
        }
        // Create user entry for club lead
        const user = {
            id: generateId(),
            name: clubName,
            email,
            password,
            role: 'club',
            sapId: sapId || '',
            collegeId,
            createdAt: new Date().toISOString(),
        };
        users.push(user);
        writeDB('users', users);

        // Create club entry
        const clubs = readDB('clubs');
        const club = {
            id: generateId(),
            userId: user.id,
            name: clubName,
            collegeId,
            leadSapIds: leadSapIds || [],
            logo: logo || '',
            status: 'pending', // needs admin approval
            createdAt: new Date().toISOString(),
        };
        clubs.push(club);
        writeDB('clubs', clubs);

        const { password: _, ...safeUser } = user;
        return res.status(201).json({ ...safeUser, club });
    }

    return res.status(400).json({ error: 'Invalid role. Use "student" or "club".' });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    const users = readDB('users');
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    const { password: _, ...safeUser } = user;

    // If club, attach club info
    if (user.role === 'club') {
        const clubs = readDB('clubs');
        const club = clubs.find(c => c.userId === user.id);
        return res.json({ ...safeUser, club });
    }

    return res.json(safeUser);
});

module.exports = router;

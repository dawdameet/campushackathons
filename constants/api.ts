import { Platform } from 'react-native';

// Use your machine's LAN IP so physical devices can reach the server
const LAN_IP = '192.168.1.161';

const getBaseUrl = () => {
    if (Platform.OS === 'android') {
        return `http://10.0.2.2:3001/api`;
    }
    if (Platform.OS === 'web') {
        return 'http://localhost:3001/api';
    }
    // iOS physical device / simulator on same network
    return `http://${LAN_IP}:3001/api`;
};

export const API_BASE = getBaseUrl();

export const api = {
    auth: {
        login: `${API_BASE}/auth/login`,
        register: `${API_BASE}/auth/register`,
    },
    events: `${API_BASE}/events`,
    applications: `${API_BASE}/applications`,
    clubs: `${API_BASE}/clubs`,
    letters: `${API_BASE}/letters`,
    admin: {
        students: `${API_BASE}/admin/students`,
        markAbsence: `${API_BASE}/admin/mark-absence`,
        revokeLetters: `${API_BASE}/admin/revoke-letters`,
        stats: `${API_BASE}/admin/stats`,
    },
};

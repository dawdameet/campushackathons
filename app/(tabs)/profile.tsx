import LetterCard from '@/components/LetterCard';
import StatusBadge from '@/components/StatusBadge';
import { api } from '@/constants/api';
import { BorderRadius, Colors, FontSizes, Shadows, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ProfileScreen() {
    const { user, logout } = useAuth();
    const [applications, setApplications] = useState<any[]>([]);
    const [letters, setLetters] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        if (!user) return;
        try {
            const [appsRes, lettersRes] = await Promise.all([
                fetch(`${api.applications}?userId=${user.id}`),
                fetch(`${api.letters}?userId=${user.id}`),
            ]);
            setApplications(await appsRes.json());
            setLetters(await lettersRes.json());
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, [user]);

    useFocusEffect(useCallback(() => { fetchData(); }, [fetchData]));

    const accepted = applications.filter(a => a.status === 'accepted').length;
    const activeLetters = letters.filter(l => l.status === 'active').length;

    return (
        <View style={s.container}>
            <ScrollView contentContainerStyle={s.scroll} refreshControl={<RefreshControl refreshing={false} onRefresh={fetchData} tintColor={Colors.primary} />}>
                <View style={s.header}>
                    <View style={s.avatar}>
                        <Ionicons name="person" size={32} color={Colors.primary} />
                    </View>
                    <Text style={s.name}>{user?.name}</Text>
                    <Text style={s.email}>{user?.email}</Text>
                    {user?.sapId && <Text style={s.sap}>SAP ID: {user.sapId}</Text>}
                </View>

                <View style={s.statsRow}>
                    <View style={[s.stat, { borderColor: Colors.primary + '40' }]}>
                        <Text style={[s.statN, { color: Colors.primary }]}>{applications.length}</Text>
                        <Text style={s.statL}>Applied</Text>
                    </View>
                    <View style={[s.stat, { borderColor: Colors.success + '40' }]}>
                        <Text style={[s.statN, { color: Colors.success }]}>{accepted}</Text>
                        <Text style={s.statL}>Accepted</Text>
                    </View>
                    <View style={[s.stat, { borderColor: Colors.cultural + '40' }]}>
                        <Text style={[s.statN, { color: Colors.cultural }]}>{activeLetters}</Text>
                        <Text style={s.statL}>Letters</Text>
                    </View>
                </View>

                {letters.length > 0 && (
                    <View style={s.sec}>
                        <View style={s.secHeader}>
                            <Ionicons name="ribbon" size={18} color={Colors.text} />
                            <Text style={s.secT}> Attendance Letters</Text>
                        </View>
                        {letters.map(l => <LetterCard key={l.id} letter={l} />)}
                    </View>
                )}

                <View style={s.sec}>
                    <View style={s.secHeader}>
                        <Ionicons name="time" size={18} color={Colors.text} />
                        <Text style={s.secT}> Participation History</Text>
                    </View>
                    {loading ? <ActivityIndicator color={Colors.primary} /> :
                        applications.length === 0 ? (
                            <View style={s.empty}>
                                <Ionicons name="document-text-outline" size={48} color={Colors.textMuted} />
                                <Text style={s.emptyT}>No applications yet</Text>
                            </View>
                        ) : (
                            applications.map(a => (
                                <View key={a.id} style={s.appCard}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={s.appTitle}>{a.eventTitle || 'Event'}</Text>
                                        <Text style={s.appDate}>{new Date(a.appliedAt).toLocaleDateString()}</Text>
                                    </View>
                                    <StatusBadge status={a.status} />
                                </View>
                            ))
                        )}
                </View>

                <TouchableOpacity style={s.logoutBtn} onPress={logout}>
                    <Ionicons name="log-out-outline" size={20} color={Colors.error} />
                    <Text style={s.logoutT}>Logout</Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scroll: { paddingBottom: Spacing.xxl },
    header: { alignItems: 'center', paddingTop: Spacing.xxl + 24, paddingBottom: Spacing.lg },
    avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: Colors.primary + '20', justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md, ...Shadows.glow },
    name: { fontSize: FontSizes.xxl, fontWeight: '800', color: Colors.text },
    email: { fontSize: FontSizes.md, color: Colors.textMuted, marginTop: Spacing.xs },
    sap: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: Spacing.xs },
    statsRow: { flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: Spacing.sm, marginBottom: Spacing.lg },
    stat: { flex: 1, backgroundColor: Colors.card, borderRadius: BorderRadius.md, padding: Spacing.md, alignItems: 'center', borderWidth: 1 },
    statN: { fontSize: FontSizes.xxl, fontWeight: '800' },
    statL: { fontSize: FontSizes.xs, color: Colors.textMuted, fontWeight: '600', marginTop: 2 },
    sec: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg },
    secHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
    secT: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text },
    appCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.cardBorder },
    appTitle: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text },
    appDate: { fontSize: FontSizes.sm, color: Colors.textMuted, marginTop: 2 },
    empty: { alignItems: 'center', paddingVertical: Spacing.xl },
    emptyT: { fontSize: FontSizes.md, color: Colors.textMuted, marginTop: Spacing.sm },
    logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, marginHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: Colors.error + '10', borderWidth: 1, borderColor: Colors.error + '20' },
    logoutT: { color: Colors.error, fontSize: FontSizes.md, fontWeight: '700' },
});

import { api } from '@/constants/api';
import { BorderRadius, Colors, FontSizes, Shadows, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function AdminDashboard() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const { user, logout } = useAuth();

    const fetchStats = useCallback(async () => {
        try {
            const res = await fetch(api.admin.stats);
            setStats(await res.json());
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, []);

    useFocusEffect(useCallback(() => { fetchStats(); }, [fetchStats]));

    return (
        <View style={s.container}>
            <ScrollView contentContainerStyle={s.scroll} refreshControl={<RefreshControl refreshing={false} onRefresh={fetchStats} tintColor={Colors.primary} />}>
                <View style={s.header}>
                    <View>
                        <View style={s.titleRow}>
                            <Ionicons name="shield-checkmark" size={22} color={Colors.text} />
                            <Text style={s.title}> Admin Dashboard</Text>
                        </View>
                        <Text style={s.sub}>System Overview</Text>
                    </View>
                    <TouchableOpacity style={s.logoutBtn} onPress={logout}>
                        <Ionicons name="log-out-outline" size={20} color={Colors.textMuted} />
                    </TouchableOpacity>
                </View>

                {loading ? <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 60 }} /> : stats && (
                    <>
                        <View style={s.grid}>
                            <StatCard icon="school" label="Students" value={stats.totalStudents} color={Colors.primary} />
                            <StatCard icon="calendar" label="Events" value={stats.totalEvents} color={Colors.success} />
                            <StatCard icon="business" label="Clubs" value={stats.totalClubs} color={Colors.cultural} />
                            <StatCard icon="hourglass" label="Pending Clubs" value={stats.pendingClubs} color={Colors.warning} />
                            <StatCard icon="document-text" label="Applications" value={stats.totalApplications} color={Colors.info} />
                            <StatCard icon="notifications" label="Pending Apps" value={stats.pendingApplications} color={Colors.error} />
                        </View>

                        <View style={s.infoCard}>
                            <Text style={s.infoTitle}>Quick Actions</Text>
                            <Text style={s.infoText}>• Go to <Text style={s.hl}>Clubs</Text> tab to approve/reject club registrations</Text>
                            <Text style={s.infoText}>• Go to <Text style={s.hl}>Students</Text> tab to manage attendance & letters</Text>
                        </View>
                    </>
                )}
            </ScrollView>
        </View>
    );
}

function StatCard({ icon, label, value, color }: any) {
    return (
        <View style={[sc.card, { borderColor: color + '40' }]}>
            <Ionicons name={icon} size={24} color={color} style={{ marginBottom: Spacing.xs }} />
            <Text style={[sc.val, { color }]}>{value}</Text>
            <Text style={sc.label}>{label}</Text>
        </View>
    );
}

const sc = StyleSheet.create({
    card: { width: '48%', backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.md, borderWidth: 1, alignItems: 'center', ...Shadows.card },
    val: { fontSize: FontSizes.xxxl, fontWeight: '800' },
    label: { fontSize: FontSizes.sm, color: Colors.textMuted, fontWeight: '600', marginTop: 2 },
});

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scroll: { paddingBottom: Spacing.xxl },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingTop: Spacing.xxl + 16, paddingBottom: Spacing.md },
    titleRow: { flexDirection: 'row', alignItems: 'center' },
    title: { fontSize: FontSizes.xxl, fontWeight: '800', color: Colors.text },
    sub: { fontSize: FontSizes.md, color: Colors.textMuted, marginTop: 2 },
    logoutBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.surface, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Colors.glassBorder },
    grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.lg, gap: Spacing.sm, marginBottom: Spacing.lg },
    infoCard: { marginHorizontal: Spacing.lg, backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.cardBorder },
    infoTitle: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm },
    infoText: { fontSize: FontSizes.md, color: Colors.textSecondary, lineHeight: 24 },
    hl: { color: Colors.primary, fontWeight: '700' },
});

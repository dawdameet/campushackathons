import StatusBadge from '@/components/StatusBadge';
import { api } from '@/constants/api';
import { BorderRadius, Colors, FontSizes, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ApplicationsScreen() {
    const [applications, setApplications] = useState<any[]>([]);
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    const fetchApps = useCallback(async () => {
        if (!user) return;
        try {
            const res = await fetch(`${api.applications}?userId=${user.id}`);
            setApplications(await res.json());
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, [user]);

    useFocusEffect(useCallback(() => { fetchApps(); }, [fetchApps]));

    const filters = ['all', 'pending', 'accepted', 'rejected'];
    const filtered = filter === 'all' ? applications : applications.filter(a => a.status === filter);

    return (
        <View style={s.container}>
            <ScrollView contentContainerStyle={s.scroll} refreshControl={<RefreshControl refreshing={false} onRefresh={fetchApps} tintColor={Colors.primary} />}>
                <View style={s.header}>
                    <Ionicons name="document-text" size={24} color={Colors.text} />
                    <Text style={s.title}> My Applications</Text>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filScroll}>
                    {filters.map(f => (
                        <TouchableOpacity key={f} style={[s.filBtn, filter === f && s.filBtnA]} onPress={() => setFilter(f)}>
                            <Text style={[s.filBtnT, filter === f && s.filBtnTA]}>{f.charAt(0).toUpperCase() + f.slice(1)}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {loading ? <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} />
                    : filtered.length === 0 ? (
                        <View style={s.empty}>
                            <Ionicons name="clipboard-outline" size={48} color={Colors.textMuted} />
                            <Text style={s.emptyT}>No applications found</Text>
                        </View>
                    ) : (
                        <View style={s.list}>
                            {filtered.map(a => (
                                <View key={a.id} style={s.appCard}>
                                    <View style={s.appRow}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={s.appTitle}>{a.eventTitle || 'Event'}</Text>
                                            <View style={s.appMeta}>
                                                <Ionicons name="calendar-outline" size={12} color={Colors.textMuted} />
                                                <Text style={s.appDate}> {new Date(a.appliedAt).toLocaleDateString()}</Text>
                                            </View>
                                        </View>
                                        <StatusBadge status={a.status} />
                                    </View>
                                </View>
                            ))}
                        </View>
                    )}
            </ScrollView>
        </View>
    );
}

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scroll: { paddingBottom: Spacing.xxl },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingTop: Spacing.xxl + 16, paddingBottom: Spacing.md },
    title: { fontSize: FontSizes.xxl, fontWeight: '800', color: Colors.text },
    filScroll: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg },
    filBtn: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1.5, borderColor: Colors.glassBorder, marginRight: Spacing.sm },
    filBtnA: { backgroundColor: Colors.primary + '20', borderColor: Colors.primary },
    filBtnT: { fontSize: FontSizes.sm, color: Colors.textMuted, fontWeight: '600' },
    filBtnTA: { color: Colors.primary },
    list: { paddingHorizontal: Spacing.lg },
    appCard: { backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.cardBorder },
    appRow: { flexDirection: 'row', alignItems: 'center' },
    appTitle: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.text },
    appMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    appDate: { fontSize: FontSizes.sm, color: Colors.textMuted },
    empty: { alignItems: 'center', paddingTop: Spacing.xxl * 2 },
    emptyT: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.text, marginTop: Spacing.md },
});

import StatusBadge from '@/components/StatusBadge';
import { api } from '@/constants/api';
import { BorderRadius, Colors, FontSizes, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function Applicants() {
    const [apps, setApps] = useState<any[]>([]);
    const [events, setEvents] = useState<any[]>([]);
    const [selectedEvent, setSelectedEvent] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    const fetchData = useCallback(async () => {
        try {
            const evRes = await fetch(api.events);
            const evData = await evRes.json();
            const clubEvts = evData.filter((e: any) => e.clubName === user?.name);
            setEvents(clubEvts);
            if (clubEvts.length > 0 && !selectedEvent) setSelectedEvent(clubEvts[0].id);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, [user]);

    useFocusEffect(useCallback(() => { fetchData(); }, [fetchData]));

    const fetchApps = useCallback(async () => {
        if (!selectedEvent) return;
        try {
            const res = await fetch(`${api.applications}?eventId=${selectedEvent}`);
            setApps(await res.json());
        } catch { }
    }, [selectedEvent]);

    useFocusEffect(useCallback(() => { fetchApps(); }, [fetchApps]));

    const handleAction = async (appId: string, status: string) => {
        try {
            await fetch(`${api.applications}/${appId}`, {
                method: 'PUT', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status }),
            });
            Alert.alert('Done', `Application ${status}`);
            fetchApps();
        } catch { Alert.alert('Error', 'Failed to update'); }
    };

    return (
        <View style={s.container}>
            <ScrollView contentContainerStyle={s.scroll}>
                <View style={s.titleRow}>
                    <Ionicons name="people" size={24} color={Colors.text} />
                    <Text style={s.title}> Applicants</Text>
                </View>

                {events.length > 0 && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.evtScroll}>
                        {events.map(e => (
                            <TouchableOpacity key={e.id} style={[s.evtBtn, selectedEvent === e.id && s.evtBtnA]} onPress={() => setSelectedEvent(e.id)}>
                                <Text style={[s.evtBtnT, selectedEvent === e.id && s.evtBtnTA]}>{e.title}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                )}

                {loading ? <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} />
                    : apps.length === 0 ? (
                        <View style={s.empty}>
                            <Ionicons name="mail-open-outline" size={48} color={Colors.textMuted} />
                            <Text style={s.emptyT}>No applicants yet</Text>
                        </View>
                    ) : (
                        <View style={s.list}>
                            {apps.map(a => (
                                <View key={a.id} style={s.appCard}>
                                    <View style={s.appRow}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={s.appName}>{a.userName}</Text>
                                            <Text style={s.appSub}>SAP: {a.sapId}</Text>
                                            <View style={s.appDateRow}>
                                                <Ionicons name="calendar-outline" size={12} color={Colors.textMuted} />
                                                <Text style={s.appDate}> Applied: {new Date(a.appliedAt).toLocaleDateString()}</Text>
                                            </View>
                                        </View>
                                        <StatusBadge status={a.status} />
                                    </View>
                                    {a.documents?.length > 0 && (
                                        <View style={s.docs}>
                                            <Ionicons name="attach" size={14} color={Colors.textSecondary} />
                                            <Text style={s.docsT}> Documents: {a.documents.join(', ')}</Text>
                                        </View>
                                    )}
                                    {a.status === 'pending' && (
                                        <View style={s.actions}>
                                            <TouchableOpacity style={s.acceptBtn} onPress={() => handleAction(a.id, 'accepted')}>
                                                <Ionicons name="checkmark" size={16} color={Colors.success} />
                                                <Text style={s.acceptT}> Accept</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity style={s.rejectBtn} onPress={() => handleAction(a.id, 'rejected')}>
                                                <Ionicons name="close" size={16} color={Colors.error} />
                                                <Text style={s.rejectT}> Reject</Text>
                                            </TouchableOpacity>
                                        </View>
                                    )}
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
    titleRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingTop: Spacing.xxl + 16, paddingBottom: Spacing.md },
    title: { fontSize: FontSizes.xxl, fontWeight: '800', color: Colors.text },
    evtScroll: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg },
    evtBtn: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1.5, borderColor: Colors.glassBorder, marginRight: Spacing.sm },
    evtBtnA: { backgroundColor: Colors.primary + '20', borderColor: Colors.primary },
    evtBtnT: { fontSize: FontSizes.sm, color: Colors.textMuted, fontWeight: '600' },
    evtBtnTA: { color: Colors.primary },
    list: { paddingHorizontal: Spacing.lg },
    appCard: { backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.cardBorder },
    appRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    appName: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text },
    appSub: { fontSize: FontSizes.sm, color: Colors.textMuted, marginTop: 2 },
    appDateRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
    appDate: { fontSize: FontSizes.xs, color: Colors.textMuted },
    docs: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceLight, borderRadius: BorderRadius.sm, padding: Spacing.sm, marginTop: Spacing.sm },
    docsT: { fontSize: FontSizes.sm, color: Colors.textSecondary },
    actions: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
    acceptBtn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.success + '20', borderRadius: BorderRadius.md, paddingVertical: Spacing.sm + 2, borderWidth: 1, borderColor: Colors.success + '40' },
    acceptT: { color: Colors.success, fontWeight: '700', fontSize: FontSizes.md },
    rejectBtn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.error + '20', borderRadius: BorderRadius.md, paddingVertical: Spacing.sm + 2, borderWidth: 1, borderColor: Colors.error + '40' },
    rejectT: { color: Colors.error, fontWeight: '700', fontSize: FontSizes.md },
    empty: { alignItems: 'center', paddingTop: Spacing.xxl * 2 },
    emptyT: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.text, marginTop: Spacing.md },
});

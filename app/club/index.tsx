import EventCard from '@/components/EventCard';
import { api } from '@/constants/api';
import { BorderRadius, Colors, FontSizes, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ClubHome() {
    const [events, setEvents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const { user, logout } = useAuth();
    const router = useRouter();

    const fetchEvents = useCallback(async () => {
        try {
            const res = await fetch(api.events);
            const data = await res.json();
            const clubEvents = data.filter((e: any) => e.clubId === user?.club?.id || e.clubName === user?.name);
            setEvents(clubEvents);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, [user]);

    useFocusEffect(useCallback(() => { fetchEvents(); }, [fetchEvents]));

    const handleDelete = async (id: string) => {
        Alert.alert('Delete Event', 'Are you sure?', [
            { text: 'Cancel' },
            {
                text: 'Delete', style: 'destructive', onPress: async () => {
                    await fetch(`${api.events}/${id}`, { method: 'DELETE' });
                    fetchEvents();
                }
            },
        ]);
    };

    return (
        <View style={s.container}>
            <ScrollView contentContainerStyle={s.scroll}>
                <View style={s.header}>
                    <View>
                        <View style={s.titleRow}>
                            <Ionicons name="business" size={22} color={Colors.text} />
                            <Text style={s.title}> Club Dashboard</Text>
                        </View>
                        <Text style={s.sub}>{user?.name}</Text>
                    </View>
                    <TouchableOpacity style={s.logoutBtn} onPress={logout}>
                        <Ionicons name="log-out-outline" size={20} color={Colors.textMuted} />
                    </TouchableOpacity>
                </View>

                {user?.club?.status === 'pending' && (
                    <View style={s.warn}>
                        <Ionicons name="hourglass-outline" size={16} color={Colors.warning} />
                        <Text style={s.warnT}> Your club is pending admin approval. You can create events after approval.</Text>
                    </View>
                )}

                <View style={s.stats}>
                    <View style={[s.stat, { borderColor: Colors.primary + '40' }]}>
                        <Text style={[s.statN, { color: Colors.primary }]}>{events.length}</Text>
                        <Text style={s.statL}>Events</Text>
                    </View>
                </View>

                {loading ? <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} />
                    : events.length === 0 ? (
                        <View style={s.empty}>
                            <Ionicons name="calendar-outline" size={48} color={Colors.textMuted} />
                            <Text style={s.emptyT}>No events yet</Text>
                            <Text style={s.emptyS}>Create your first event</Text>
                        </View>
                    ) : (
                        <View style={s.list}>
                            <Text style={s.secTitle}>Your Events</Text>
                            {events.map(ev => (
                                <View key={ev.id}>
                                    <EventCard event={ev} onPress={() => router.push(`/event/${ev.id}`)} />
                                    <TouchableOpacity style={s.delBtn} onPress={() => handleDelete(ev.id)}>
                                        <Ionicons name="trash-outline" size={14} color={Colors.error} />
                                        <Text style={s.delT}> Delete</Text>
                                    </TouchableOpacity>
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
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingTop: Spacing.xxl + 16, paddingBottom: Spacing.md },
    titleRow: { flexDirection: 'row', alignItems: 'center' },
    title: { fontSize: FontSizes.xxl, fontWeight: '800', color: Colors.text },
    sub: { fontSize: FontSizes.md, color: Colors.textMuted, marginTop: 2 },
    logoutBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.surface, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Colors.glassBorder },
    warn: { flexDirection: 'row', alignItems: 'center', marginHorizontal: Spacing.lg, backgroundColor: Colors.warning + '15', borderRadius: BorderRadius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.warning + '30', marginBottom: Spacing.md },
    warnT: { color: Colors.warning, fontSize: FontSizes.sm, flex: 1 },
    stats: { flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: Spacing.sm, marginBottom: Spacing.lg },
    stat: { flex: 1, backgroundColor: Colors.card, borderRadius: BorderRadius.md, padding: Spacing.md, alignItems: 'center', borderWidth: 1 },
    statN: { fontSize: FontSizes.xxl, fontWeight: '800' },
    statL: { fontSize: FontSizes.xs, color: Colors.textMuted, fontWeight: '600', marginTop: 2 },
    list: { paddingHorizontal: Spacing.lg },
    secTitle: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md },
    delBtn: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', marginTop: -Spacing.sm, marginBottom: Spacing.md },
    delT: { color: Colors.error, fontSize: FontSizes.sm, fontWeight: '600' },
    empty: { alignItems: 'center', paddingTop: Spacing.xxl * 2 },
    emptyT: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.text, marginTop: Spacing.md },
    emptyS: { fontSize: FontSizes.md, color: Colors.textMuted, marginTop: Spacing.xs },
});

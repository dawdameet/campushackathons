import StatusBadge from '@/components/StatusBadge';
import { api } from '@/constants/api';
import { BorderRadius, Colors, FontSizes, Spacing } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function AdminClubs() {
    const [clubs, setClubs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchClubs = useCallback(async () => {
        try {
            const res = await fetch(api.clubs);
            setClubs(await res.json());
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, []);

    useFocusEffect(useCallback(() => { fetchClubs(); }, [fetchClubs]));

    const handleAction = async (id: string, action: 'approve' | 'reject') => {
        try {
            await fetch(`${api.clubs}/${id}/${action}`, { method: 'PUT' });
            Alert.alert('Done', `Club ${action}d`);
            fetchClubs();
        } catch { Alert.alert('Error', 'Failed'); }
    };

    const pending = clubs.filter(c => c.status === 'pending');
    const approved = clubs.filter(c => c.status === 'approved');

    return (
        <View style={s.container}>
            <ScrollView contentContainerStyle={s.scroll} refreshControl={<RefreshControl refreshing={false} onRefresh={fetchClubs} tintColor={Colors.primary} />}>
                <View style={s.titleRow}>
                    <Ionicons name="business" size={24} color={Colors.text} />
                    <Text style={s.title}> Club Management</Text>
                </View>

                {loading ? <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} /> : (
                    <>
                        {pending.length > 0 && (
                            <View style={s.sec}>
                                <View style={s.secHeader}>
                                    <Ionicons name="hourglass-outline" size={16} color={Colors.warning} />
                                    <Text style={s.secT}> Pending Approval ({pending.length})</Text>
                                </View>
                                {pending.map(c => (
                                    <View key={c.id} style={s.card}>
                                        <View style={s.row}>
                                            <View style={s.logo}><Text style={s.logoT}>{c.name.charAt(0)}</Text></View>
                                            <View style={{ flex: 1 }}>
                                                <Text style={s.name}>{c.name}</Text>
                                                <Text style={s.sub}>ID: {c.collegeId}</Text>
                                                <Text style={s.sub}>Leads: {c.leadSapIds?.join(', ') || '—'}</Text>
                                            </View>
                                            <StatusBadge status="pending" />
                                        </View>
                                        <View style={s.actions}>
                                            <TouchableOpacity style={s.approveBtn} onPress={() => handleAction(c.id, 'approve')}>
                                                <Ionicons name="checkmark" size={16} color={Colors.success} />
                                                <Text style={s.approveT}> Approve</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity style={s.rejectBtn} onPress={() => handleAction(c.id, 'reject')}>
                                                <Ionicons name="close" size={16} color={Colors.error} />
                                                <Text style={s.rejectT}> Reject</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                ))}
                            </View>
                        )}

                        {approved.length > 0 && (
                            <View style={s.sec}>
                                <View style={s.secHeader}>
                                    <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
                                    <Text style={s.secT}> Approved ({approved.length})</Text>
                                </View>
                                {approved.map(c => (
                                    <View key={c.id} style={s.card}>
                                        <View style={s.row}>
                                            <View style={[s.logo, { backgroundColor: Colors.success + '20' }]}><Text style={[s.logoT, { color: Colors.success }]}>{c.name.charAt(0)}</Text></View>
                                            <View style={{ flex: 1 }}><Text style={s.name}>{c.name}</Text><Text style={s.sub}>ID: {c.collegeId}</Text></View>
                                            <StatusBadge status="approved" />
                                        </View>
                                    </View>
                                ))}
                            </View>
                        )}

                        {clubs.length === 0 && (
                            <View style={s.empty}>
                                <Ionicons name="business-outline" size={48} color={Colors.textMuted} />
                                <Text style={s.emptyT}>No clubs registered yet</Text>
                            </View>
                        )}
                    </>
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
    sec: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg },
    secHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
    secT: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text },
    card: { backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.cardBorder },
    row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
    logo: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primary + '20', justifyContent: 'center', alignItems: 'center' },
    logoT: { fontSize: 18, fontWeight: '800', color: Colors.primary },
    name: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text },
    sub: { fontSize: FontSizes.sm, color: Colors.textMuted, marginTop: 1 },
    actions: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
    approveBtn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.success + '20', borderRadius: BorderRadius.md, paddingVertical: Spacing.sm + 2, borderWidth: 1, borderColor: Colors.success + '40' },
    approveT: { color: Colors.success, fontWeight: '700', fontSize: FontSizes.md },
    rejectBtn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.error + '20', borderRadius: BorderRadius.md, paddingVertical: Spacing.sm + 2, borderWidth: 1, borderColor: Colors.error + '40' },
    rejectT: { color: Colors.error, fontWeight: '700', fontSize: FontSizes.md },
    empty: { alignItems: 'center', paddingTop: Spacing.xxl * 2 },
    emptyT: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.text, marginTop: Spacing.md },
});

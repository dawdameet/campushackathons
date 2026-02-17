import { api } from '@/constants/api';
import { BorderRadius, Colors, FontSizes, Spacing } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function AdminStudents() {
    const [students, setStudents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [threshold, setThreshold] = useState('3');

    const fetchStudents = useCallback(async () => {
        try {
            const res = await fetch(api.admin.students);
            setStudents(await res.json());
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, []);

    useFocusEffect(useCallback(() => { fetchStudents(); }, [fetchStudents]));

    const handleBulkRevoke = async () => {
        const t = parseInt(threshold);
        if (!t || t < 1) { Alert.alert('Error', 'Enter a valid threshold'); return; }
        Alert.alert('Confirm', `Revoke letters for students with ≥${t} absences?`, [
            { text: 'Cancel' },
            {
                text: 'Revoke', style: 'destructive', onPress: async () => {
                    try {
                        const res = await fetch(api.admin.revokeLetters, {
                            method: 'PUT', headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ threshold: t }),
                        });
                        const data = await res.json();
                        Alert.alert('Done', data.message);
                        fetchStudents();
                    } catch { Alert.alert('Error', 'Failed'); }
                }
            },
        ]);
    };

    const handleMarkAbsence = async (userId: string) => {
        try {
            await fetch(api.admin.markAbsence, {
                method: 'PUT', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId }),
            });
            Alert.alert('Done', 'Absence recorded');
            fetchStudents();
        } catch { Alert.alert('Error', 'Failed'); }
    };

    return (
        <View style={s.container}>
            <ScrollView contentContainerStyle={s.scroll} refreshControl={<RefreshControl refreshing={false} onRefresh={fetchStudents} tintColor={Colors.primary} />}>
                <View style={s.titleRow}>
                    <Ionicons name="school" size={24} color={Colors.text} />
                    <Text style={s.title}> Student Management</Text>
                </View>

                {/* Bulk revoke */}
                <View style={s.revokeCard}>
                    <View style={s.revokeHeader}>
                        <Ionicons name="warning" size={18} color={Colors.error} />
                        <Text style={s.revokeTitle}> Bulk Letter Revocation</Text>
                    </View>
                    <Text style={s.revokeDesc}>Revoke all active letters for students exceeding absence threshold</Text>
                    <View style={s.revokeRow}>
                        <TextInput style={s.revokeInput} value={threshold} onChangeText={setThreshold} keyboardType="numeric" placeholder="3" placeholderTextColor={Colors.textMuted} selectionColor={Colors.primary} />
                        <TouchableOpacity style={s.revokeBtn} onPress={handleBulkRevoke}>
                            <Ionicons name="ban" size={16} color="#FFF" />
                            <Text style={s.revokeBtnT}> Revoke Letters</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {loading ? <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} /> : (
                    <View style={s.list}>
                        <Text style={s.secT}>All Students ({students.length})</Text>
                        {students.length === 0 ? (
                            <View style={s.empty}><Text style={s.emptyT}>No students registered</Text></View>
                        ) : (
                            students.map(st => (
                                <View key={st.id} style={s.card}>
                                    <View style={s.row}>
                                        <View style={s.avatar}>
                                            <Ionicons name="person" size={18} color={Colors.primary} />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={s.name}>{st.name}</Text>
                                            <Text style={s.sub}>SAP: {st.sapId} • {st.email}</Text>
                                        </View>
                                    </View>
                                    <View style={s.statsRow}>
                                        <View style={s.statItem}>
                                            <Text style={[s.statVal, { color: Colors.error }]}>{st.missedCount}</Text>
                                            <Text style={s.statLbl}>Absences</Text>
                                        </View>
                                        <View style={s.statItem}>
                                            <Text style={[s.statVal, { color: Colors.success }]}>{st.activeLetters}</Text>
                                            <Text style={s.statLbl}>Active</Text>
                                        </View>
                                        <View style={s.statItem}>
                                            <Text style={[s.statVal, { color: Colors.textMuted }]}>{st.revokedLetters}</Text>
                                            <Text style={s.statLbl}>Revoked</Text>
                                        </View>
                                        <View style={s.statItem}>
                                            <Text style={[s.statVal, { color: Colors.primary }]}>{st.totalLetters}</Text>
                                            <Text style={s.statLbl}>Total</Text>
                                        </View>
                                    </View>
                                    <TouchableOpacity style={s.absBtn} onPress={() => handleMarkAbsence(st.id)}>
                                        <Ionicons name="alert-circle-outline" size={14} color={Colors.warning} />
                                        <Text style={s.absBtnT}> Mark Absence</Text>
                                    </TouchableOpacity>
                                </View>
                            ))
                        )}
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
    revokeCard: { marginHorizontal: Spacing.lg, backgroundColor: Colors.error + '08', borderRadius: BorderRadius.lg, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.error + '20', marginBottom: Spacing.lg },
    revokeHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs },
    revokeTitle: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text },
    revokeDesc: { fontSize: FontSizes.sm, color: Colors.textMuted, marginBottom: Spacing.md },
    revokeRow: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'center' },
    revokeInput: { backgroundColor: Colors.surfaceLight, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.glassBorder, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: Colors.text, fontSize: FontSizes.md, width: 60, textAlign: 'center' },
    revokeBtn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.error, borderRadius: BorderRadius.md, paddingVertical: Spacing.sm + 2 },
    revokeBtnT: { color: '#FFF', fontWeight: '700', fontSize: FontSizes.md },
    list: { paddingHorizontal: Spacing.lg },
    secT: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md },
    card: { backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.cardBorder },
    row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.sm },
    avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary + '20', justifyContent: 'center', alignItems: 'center' },
    name: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.text },
    sub: { fontSize: FontSizes.sm, color: Colors.textMuted, marginTop: 1 },
    statsRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.sm },
    statItem: { alignItems: 'center' },
    statVal: { fontSize: FontSizes.lg, fontWeight: '800' },
    statLbl: { fontSize: FontSizes.xs, color: Colors.textMuted, fontWeight: '600' },
    absBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.warning + '20', borderRadius: BorderRadius.md, paddingVertical: Spacing.sm, borderWidth: 1, borderColor: Colors.warning + '40' },
    absBtnT: { color: Colors.warning, fontWeight: '700', fontSize: FontSizes.sm },
    empty: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.lg, alignItems: 'center' },
    emptyT: { color: Colors.textMuted, fontSize: FontSizes.md },
});

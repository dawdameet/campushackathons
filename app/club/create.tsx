import { api } from '@/constants/api';
import { BorderRadius, Colors, FontSizes, Shadows, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function CreateEvent() {
    const { user } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        title: '', type: 'Hackathon', description: '', dateStart: '', dateEnd: '',
        venue: '', category: 'Technical', maxParticipants: '100',
        approvalMode: 'auto', hasReqs: false, teamEnabled: false,
        minSize: '2', maxSize: '4',
    });

    const update = (k: string, v: any) => setForm(p => ({ ...p, [k]: v }));

    const handleCreate = async () => {
        if (!form.title || !form.dateStart || !form.venue) {
            Alert.alert('Error', 'Title, start date, and venue are required'); return;
        }
        setLoading(true);
        try {
            const body = {
                clubId: user?.club?.id || '', clubName: user?.name || '',
                title: form.title, type: form.type, description: form.description,
                dateStart: new Date(form.dateStart).toISOString(),
                dateEnd: form.dateEnd ? new Date(form.dateEnd).toISOString() : new Date(form.dateStart).toISOString(),
                venue: form.venue, category: form.category,
                maxParticipants: parseInt(form.maxParticipants) || 100,
                requirements: form.hasReqs ? ['Resume'] : [],
                approvalMode: form.hasReqs ? 'manual' : form.approvalMode,
                teamRules: { enabled: form.teamEnabled, minSize: parseInt(form.minSize) || 1, maxSize: parseInt(form.maxSize) || 1 },
            };
            const res = await fetch(api.events, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
            if (res.ok) { Alert.alert('Success', 'Event created!'); router.back(); }
            else { const d = await res.json(); Alert.alert('Error', d.error); }
        } catch { Alert.alert('Error', 'Network error'); }
        finally { setLoading(false); }
    };

    const types = ['Hackathon', 'Seminar', 'Non-Technical'];
    const cats = ['Technical', 'Cultural', 'Sports'];

    return (
        <View style={s.container}>
            <ScrollView contentContainerStyle={s.scroll}>
                <View style={s.titleRow}>
                    <Ionicons name="add-circle" size={24} color={Colors.text} />
                    <Text style={s.title}> Create Event</Text>
                </View>

                <View style={s.card}>
                    <Field label="Event Title" value={form.title} onChange={v => update('title', v)} placeholder="HackFusion 2026" />

                    <Text style={s.lbl}>TYPE</Text>
                    <View style={s.chips}>
                        {types.map(t => (
                            <TouchableOpacity key={t} style={[s.chip, form.type === t && s.chipA]} onPress={() => update('type', t)}>
                                <Text style={[s.chipT, form.type === t && s.chipTA]}>{t}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <Text style={s.lbl}>CATEGORY</Text>
                    <View style={s.chips}>
                        {cats.map(c => (
                            <TouchableOpacity key={c} style={[s.chip, form.category === c && s.chipA]} onPress={() => update('category', c)}>
                                <Text style={[s.chipT, form.category === c && s.chipTA]}>{c}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <Field label="Description" value={form.description} onChange={v => update('description', v)} placeholder="Describe your event..." multiline />
                    <Field label="Start Date (YYYY-MM-DD)" value={form.dateStart} onChange={v => update('dateStart', v)} placeholder="2026-03-15" />
                    <Field label="End Date (YYYY-MM-DD)" value={form.dateEnd} onChange={v => update('dateEnd', v)} placeholder="2026-03-16" />
                    <Field label="Venue" value={form.venue} onChange={v => update('venue', v)} placeholder="Main Auditorium" />
                    <Field label="Max Participants" value={form.maxParticipants} onChange={v => update('maxParticipants', v)} placeholder="100" keyboard="numeric" />

                    {/* Toggles */}
                    <TouchableOpacity style={s.toggle} onPress={() => update('hasReqs', !form.hasReqs)}>
                        <View style={s.toggleLeft}>
                            <Ionicons name="clipboard-outline" size={18} color={Colors.text} />
                            <Text style={s.toggleT}> Require Documents</Text>
                        </View>
                        <View style={[s.toggleBox, form.hasReqs && s.toggleBoxA]}>
                            {form.hasReqs && <Ionicons name="checkmark" size={14} color="#FFF" />}
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity style={s.toggle} onPress={() => update('teamEnabled', !form.teamEnabled)}>
                        <View style={s.toggleLeft}>
                            <Ionicons name="people-outline" size={18} color={Colors.text} />
                            <Text style={s.toggleT}> Enable Team Formation</Text>
                        </View>
                        <View style={[s.toggleBox, form.teamEnabled && s.toggleBoxA]}>
                            {form.teamEnabled && <Ionicons name="checkmark" size={14} color="#FFF" />}
                        </View>
                    </TouchableOpacity>

                    {form.teamEnabled && (
                        <View style={s.teamRow}>
                            <Field label="Min Size" value={form.minSize} onChange={v => update('minSize', v)} keyboard="numeric" />
                            <Field label="Max Size" value={form.maxSize} onChange={v => update('maxSize', v)} keyboard="numeric" />
                        </View>
                    )}

                    <TouchableOpacity style={[s.btn, loading && { opacity: 0.6 }]} onPress={handleCreate} disabled={loading}>
                        {loading ? <ActivityIndicator color="#FFF" /> : (
                            <View style={s.btnInner}>
                                <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                                <Text style={s.btnT}> Create Event</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}

function Field({ label, value, onChange, placeholder, multiline, keyboard }: any) {
    return (
        <View style={f.g}>
            <Text style={f.l}>{label?.toUpperCase()}</Text>
            <TextInput style={[f.i, multiline && { height: 80, textAlignVertical: 'top' }]} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={Colors.textMuted} multiline={multiline} keyboardType={keyboard} selectionColor={Colors.primary} />
        </View>
    );
}

const f = StyleSheet.create({
    g: { marginBottom: Spacing.md },
    l: { fontSize: FontSizes.xs, color: Colors.textSecondary, fontWeight: '600', marginBottom: Spacing.sm, letterSpacing: 0.5 },
    i: { backgroundColor: Colors.surfaceLight, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.glassBorder, paddingHorizontal: Spacing.md, paddingVertical: Spacing.md, color: Colors.text, fontSize: FontSizes.md },
});

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scroll: { padding: Spacing.lg, paddingTop: Spacing.xxl + 16, paddingBottom: Spacing.xxl },
    titleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.lg },
    title: { fontSize: FontSizes.xxl, fontWeight: '800', color: Colors.text },
    card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.xl, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.cardBorder },
    lbl: { fontSize: FontSizes.xs, color: Colors.textSecondary, fontWeight: '600', marginBottom: Spacing.sm, letterSpacing: 0.5 },
    chips: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md, flexWrap: 'wrap' },
    chip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1.5, borderColor: Colors.glassBorder },
    chipA: { backgroundColor: Colors.primary, borderColor: Colors.primary },
    chipT: { fontSize: FontSizes.sm, color: Colors.textMuted, fontWeight: '600' },
    chipTA: { color: '#FFF' },
    toggle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.glassBorder },
    toggleLeft: { flexDirection: 'row', alignItems: 'center' },
    toggleT: { fontSize: FontSizes.md, color: Colors.text, fontWeight: '500' },
    toggleBox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: Colors.textMuted, justifyContent: 'center', alignItems: 'center' },
    toggleBoxA: { backgroundColor: Colors.primary, borderColor: Colors.primary },
    teamRow: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.sm },
    btn: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, paddingVertical: Spacing.md + 4, alignItems: 'center', marginTop: Spacing.lg, ...Shadows.glow },
    btnInner: { flexDirection: 'row', alignItems: 'center' },
    btnT: { color: '#FFF', fontSize: FontSizes.lg, fontWeight: '700' },
});

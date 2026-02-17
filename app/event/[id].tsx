import StatusBadge from '@/components/StatusBadge';
import { api } from '@/constants/api';
import { BorderRadius, Colors, FontSizes, Shadows, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function EventDetail() {
    const { id } = useLocalSearchParams();
    const [event, setEvent] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);
    const [applied, setApplied] = useState(false);
    const { user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        fetchEvent();
        checkApplication();
    }, [id]);

    const fetchEvent = async () => {
        try {
            const res = await fetch(`${api.events}/${id}`);
            setEvent(await res.json());
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const checkApplication = async () => {
        if (!user) return;
        try {
            const res = await fetch(`${api.applications}?userId=${user.id}&eventId=${id}`);
            const data = await res.json();
            if (data.length > 0) setApplied(true);
        } catch { }
    };

    const handleApply = async () => {
        if (!user) { Alert.alert('Login Required'); return; }
        setApplying(true);
        try {
            const res = await fetch(api.applications, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    eventId: id, userId: user.id, userName: user.name, sapId: user.sapId,
                }),
            });
            const data = await res.json();
            if (res.ok) {
                setApplied(true);
                const msg = data.status === 'accepted'
                    ? 'You are registered! An attendance letter has been generated.'
                    : 'Your application is pending review by the club.';
                Alert.alert('Success', msg);
            } else {
                Alert.alert('Error', data.error);
            }
        } catch { Alert.alert('Error', 'Network error'); }
        finally { setApplying(false); }
    };

    if (loading) return <View style={s.center}><ActivityIndicator size="large" color={Colors.primary} /></View>;
    if (!event) return <View style={s.center}><Text style={s.err}>Event not found</Text></View>;

    const start = new Date(event.dateStart);
    const end = new Date(event.dateEnd);
    const fmt = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    const fmtTime = (d: Date) => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    const catColor = event.category === 'Technical' ? Colors.technical : event.category === 'Cultural' ? Colors.cultural : Colors.sports;
    const fill = Math.min((event.currentParticipants / event.maxParticipants) * 100, 100);
    const hasReqs = event.requirements?.length > 0;

    return (
        <View style={s.container}>
            <ScrollView contentContainerStyle={s.scroll}>
                <TouchableOpacity style={s.back} onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={20} color={Colors.primary} />
                    <Text style={s.backT}> Back</Text>
                </TouchableOpacity>

                <View style={[s.catBadge, { backgroundColor: catColor + '20', borderColor: catColor + '40' }]}>
                    <Text style={[s.catText, { color: catColor }]}>{event.category} • {event.type}</Text>
                </View>

                <Text style={s.title}>{event.title}</Text>
                <Text style={s.club}>by {event.clubName}</Text>

                {/* Info cards */}
                <View style={s.infoGrid}>
                    <View style={s.infoCard}>
                        <Ionicons name="calendar" size={20} color={Colors.primary} />
                        <Text style={s.infoLabel}>Date</Text>
                        <Text style={s.infoVal}>{fmt(start)}</Text>
                        {fmt(start) !== fmt(end) && <Text style={s.infoVal}>to {fmt(end)}</Text>}
                    </View>
                    <View style={s.infoCard}>
                        <Ionicons name="time" size={20} color={Colors.primary} />
                        <Text style={s.infoLabel}>Time</Text>
                        <Text style={s.infoVal}>{fmtTime(start)}</Text>
                    </View>
                    <View style={s.infoCard}>
                        <Ionicons name="location" size={20} color={Colors.primary} />
                        <Text style={s.infoLabel}>Venue</Text>
                        <Text style={s.infoVal}>{event.venue}</Text>
                    </View>
                    <View style={s.infoCard}>
                        <Ionicons name="people" size={20} color={Colors.primary} />
                        <Text style={s.infoLabel}>Capacity</Text>
                        <Text style={s.infoVal}>{event.currentParticipants}/{event.maxParticipants}</Text>
                    </View>
                </View>

                {/* Capacity bar */}
                <View style={s.capSection}>
                    <View style={s.capBar}><View style={[s.capFill, { width: `${fill}%`, backgroundColor: catColor }]} /></View>
                    <Text style={s.capText}>{Math.round(fill)}% filled</Text>
                </View>

                {/* Description */}
                <View style={s.descCard}>
                    <Text style={s.descTitle}>About this Event</Text>
                    <Text style={s.descText}>{event.description}</Text>
                </View>

                {/* Requirements */}
                {hasReqs && (
                    <View style={s.reqCard}>
                        <View style={s.reqHeader}>
                            <Ionicons name="clipboard" size={18} color={Colors.text} />
                            <Text style={s.reqTitle}> Requirements</Text>
                        </View>
                        {event.requirements.map((r: string, i: number) => (
                            <View key={i} style={s.reqItem}>
                                <Ionicons name="checkmark-circle-outline" size={14} color={Colors.warning} />
                                <Text style={s.reqText}> {r}</Text>
                            </View>
                        ))}
                        <Text style={s.reqNote}>Applications require manual approval by the club</Text>
                    </View>
                )}

                {/* Team rules */}
                {event.teamRules?.enabled && (
                    <View style={s.teamCard}>
                        <View style={s.reqHeader}>
                            <Ionicons name="people" size={18} color={Colors.text} />
                            <Text style={s.teamTitle}> Team Formation</Text>
                        </View>
                        <Text style={s.teamText}>Team size: {event.teamRules.minSize} — {event.teamRules.maxSize} members</Text>
                    </View>
                )}

                {/* Approval mode */}
                <View style={s.modeCard}>
                    <Text style={s.modeLabel}>Approval Mode</Text>
                    <StatusBadge status={event.approvalMode === 'auto' ? 'accepted' : 'pending'} size="md" />
                    <Text style={s.modeText}>
                        {event.approvalMode === 'auto' ? 'Auto-accept (no review needed)' : 'Manual review by club organizers'}
                    </Text>
                </View>
            </ScrollView>

            {/* Fixed bottom CTA */}
            {user?.role === 'student' && (
                <View style={s.ctaBar}>
                    <TouchableOpacity
                        style={[s.ctaBtn, applied && s.ctaApplied]}
                        onPress={handleApply}
                        disabled={applied || applying}
                        activeOpacity={0.85}
                    >
                        {applying ? <ActivityIndicator color="#FFF" /> : (
                            <View style={s.ctaInner}>
                                <Ionicons name={applied ? 'checkmark-circle' : 'paper-plane'} size={20} color="#FFF" />
                                <Text style={s.ctaBtnText}> {applied ? 'Applied' : hasReqs ? 'Apply Now' : 'Register / RSVP'}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
    err: { color: Colors.error, fontSize: FontSizes.lg },
    scroll: { padding: Spacing.lg, paddingTop: Spacing.xxl + 16, paddingBottom: 100 },
    back: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
    backT: { color: Colors.primary, fontSize: FontSizes.md, fontWeight: '600' },
    catBadge: { alignSelf: 'flex-start', paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs + 2, borderRadius: BorderRadius.full, borderWidth: 1, marginBottom: Spacing.sm },
    catText: { fontSize: FontSizes.sm, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
    title: { fontSize: FontSizes.xxxl, fontWeight: '800', color: Colors.text, letterSpacing: -1, marginBottom: Spacing.xs },
    club: { fontSize: FontSizes.md, color: Colors.textMuted, marginBottom: Spacing.lg },
    infoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.md },
    infoCard: { width: '48%', backgroundColor: Colors.card, borderRadius: BorderRadius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.cardBorder },
    infoLabel: { fontSize: FontSizes.xs, color: Colors.textMuted, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: Spacing.xs },
    infoVal: { fontSize: FontSizes.md, color: Colors.text, fontWeight: '600', marginTop: 2 },
    capSection: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.lg },
    capBar: { flex: 1, height: 6, backgroundColor: Colors.surfaceLight, borderRadius: BorderRadius.full, overflow: 'hidden' },
    capFill: { height: '100%', borderRadius: BorderRadius.full },
    capText: { fontSize: FontSizes.xs, color: Colors.textMuted, fontWeight: '600' },
    descCard: { backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.cardBorder },
    descTitle: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm },
    descText: { fontSize: FontSizes.md, color: Colors.textSecondary, lineHeight: 22 },
    reqCard: { backgroundColor: Colors.warning + '08', borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.warning + '20' },
    reqHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
    reqTitle: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text },
    reqItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginBottom: Spacing.xs },
    reqText: { color: Colors.textSecondary, fontSize: FontSizes.md },
    reqNote: { fontSize: FontSizes.sm, color: Colors.warning, marginTop: Spacing.sm, fontStyle: 'italic' },
    teamCard: { backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.cardBorder },
    teamTitle: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text },
    teamText: { fontSize: FontSizes.md, color: Colors.textSecondary, marginTop: Spacing.sm },
    modeCard: { backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.cardBorder },
    modeLabel: { fontSize: FontSizes.xs, color: Colors.textMuted, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: Spacing.sm },
    modeText: { fontSize: FontSizes.sm, color: Colors.textMuted, marginTop: Spacing.sm },
    ctaBar: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: Spacing.lg, backgroundColor: Colors.background, borderTopWidth: 1, borderTopColor: Colors.cardBorder },
    ctaBtn: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, paddingVertical: Spacing.md + 4, alignItems: 'center', ...Shadows.glow },
    ctaApplied: { backgroundColor: Colors.success },
    ctaInner: { flexDirection: 'row', alignItems: 'center' },
    ctaBtnText: { color: '#FFF', fontSize: FontSizes.lg, fontWeight: '700' },
});

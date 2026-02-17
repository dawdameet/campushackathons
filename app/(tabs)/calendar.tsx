import { api } from '@/constants/api';
import { BorderRadius, Colors, FontSizes, Spacing } from '@/constants/theme';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text, TouchableOpacity,
    View,
} from 'react-native';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

export default function CalendarScreen() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const [events, setEvents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const fetchEvents = useCallback(async () => {
        try {
            const res = await fetch(api.events);
            const data = await res.json();
            setEvents(data);
        } catch (err) {
            console.error('Failed to fetch events:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(useCallback(() => { fetchEvents(); }, [fetchEvents]));

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

    // Build event map for this month
    const eventMap: Record<string, any[]> = {};
    events.forEach(event => {
        const start = new Date(event.dateStart);
        const end = new Date(event.dateEnd);
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            if (d.getMonth() === month && d.getFullYear() === year) {
                const key = d.getDate().toString();
                if (!eventMap[key]) eventMap[key] = [];
                eventMap[key].push(event);
            }
        }
    });

    const selectedEvents = selectedDate ? (eventMap[selectedDate] || []) : [];

    const getCategoryColor = (category: string) => {
        if (category === 'Technical') return Colors.technical;
        if (category === 'Cultural') return Colors.cultural;
        return Colors.sports;
    };

    // Build calendar grid
    const calendarDays: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) calendarDays.push(null);
    for (let d = 1; d <= daysInMonth; d++) calendarDays.push(d);

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>📅 Calendar</Text>
                </View>

                {/* Month navigation */}
                <View style={styles.monthNav}>
                    <TouchableOpacity onPress={prevMonth} style={styles.navBtn}>
                        <Text style={styles.navText}>‹</Text>
                    </TouchableOpacity>
                    <Text style={styles.monthTitle}>{MONTH_NAMES[month]} {year}</Text>
                    <TouchableOpacity onPress={nextMonth} style={styles.navBtn}>
                        <Text style={styles.navText}>›</Text>
                    </TouchableOpacity>
                </View>

                {/* Day headers */}
                <View style={styles.weekRow}>
                    {DAYS.map(d => (
                        <View key={d} style={styles.weekDay}>
                            <Text style={styles.weekDayText}>{d}</Text>
                        </View>
                    ))}
                </View>

                {/* Calendar grid */}
                {loading ? (
                    <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} />
                ) : (
                    <View style={styles.calGrid}>
                        {calendarDays.map((day, idx) => {
                            const dayEvents = day ? (eventMap[day.toString()] || []) : [];
                            const isSelected = selectedDate === day?.toString();
                            const isToday =
                                day === new Date().getDate() &&
                                month === new Date().getMonth() &&
                                year === new Date().getFullYear();

                            return (
                                <TouchableOpacity
                                    key={idx}
                                    style={[
                                        styles.dayCell,
                                        isSelected && styles.dayCellSelected,
                                        isToday && styles.dayCellToday,
                                    ]}
                                    onPress={() => day && setSelectedDate(day.toString())}
                                    disabled={!day}
                                >
                                    {day && (
                                        <>
                                            <Text style={[
                                                styles.dayText,
                                                isSelected && styles.dayTextSelected,
                                                isToday && !isSelected && styles.dayTextToday,
                                            ]}>
                                                {day}
                                            </Text>
                                            {dayEvents.length > 0 && (
                                                <View style={styles.dotRow}>
                                                    {dayEvents.slice(0, 3).map((ev, i) => (
                                                        <View
                                                            key={i}
                                                            style={[styles.eventDot, { backgroundColor: getCategoryColor(ev.category) }]}
                                                        />
                                                    ))}
                                                </View>
                                            )}
                                        </>
                                    )}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}

                {/* Selected day events */}
                {selectedDate && (
                    <View style={styles.eventsSection}>
                        <Text style={styles.eventsSectionTitle}>
                            Events on {MONTH_NAMES[month]} {selectedDate}
                        </Text>
                        {selectedEvents.length === 0 ? (
                            <View style={styles.noEvents}>
                                <Text style={styles.noEventsText}>No events on this day</Text>
                            </View>
                        ) : (
                            selectedEvents.map(event => (
                                <TouchableOpacity
                                    key={event.id}
                                    style={styles.eventItem}
                                    onPress={() => router.push(`/event/${event.id}`)}
                                >
                                    <View style={[styles.eventAccent, { backgroundColor: getCategoryColor(event.category) }]} />
                                    <View style={styles.eventInfo}>
                                        <Text style={styles.eventTitle}>{event.title}</Text>
                                        <Text style={styles.eventSub}>{event.clubName} • {event.venue}</Text>
                                        <Text style={styles.eventTime}>
                                            {new Date(event.dateStart).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                                        </Text>
                                    </View>
                                    <View style={[styles.categoryTag, { backgroundColor: getCategoryColor(event.category) + '20' }]}>
                                        <Text style={[styles.categoryTagText, { color: getCategoryColor(event.category) }]}>
                                            {event.category}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            ))
                        )}
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scrollContent: { paddingBottom: Spacing.xxl },
    header: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.xxl + 16,
        paddingBottom: Spacing.md,
    },
    title: {
        fontSize: FontSizes.xxl,
        fontWeight: '800',
        color: Colors.text,
    },
    monthNav: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.md,
    },
    navBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.glassBorder,
    },
    navText: { fontSize: 24, color: Colors.text, fontWeight: '300' },
    monthTitle: {
        fontSize: FontSizes.xl,
        fontWeight: '700',
        color: Colors.text,
    },
    weekRow: {
        flexDirection: 'row',
        paddingHorizontal: Spacing.sm,
        marginBottom: Spacing.sm,
    },
    weekDay: { flex: 1, alignItems: 'center' },
    weekDayText: {
        fontSize: FontSizes.xs,
        color: Colors.textMuted,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    calGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: Spacing.sm,
    },
    dayCell: {
        width: '14.28%',
        aspectRatio: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 2,
    },
    dayCellSelected: {
        backgroundColor: Colors.primary,
        borderRadius: BorderRadius.md,
    },
    dayCellToday: {
        borderWidth: 1.5,
        borderColor: Colors.primary,
        borderRadius: BorderRadius.md,
    },
    dayText: {
        fontSize: FontSizes.md,
        color: Colors.text,
        fontWeight: '500',
    },
    dayTextSelected: { color: '#FFF', fontWeight: '700' },
    dayTextToday: { color: Colors.primary, fontWeight: '700' },
    dotRow: {
        flexDirection: 'row',
        gap: 2,
        marginTop: 2,
    },
    eventDot: {
        width: 4,
        height: 4,
        borderRadius: 2,
    },
    eventsSection: {
        paddingHorizontal: Spacing.lg,
        marginTop: Spacing.lg,
    },
    eventsSectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: '700',
        color: Colors.text,
        marginBottom: Spacing.md,
    },
    noEvents: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.md,
        padding: Spacing.lg,
        alignItems: 'center',
    },
    noEventsText: { color: Colors.textMuted, fontSize: FontSizes.md },
    eventItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.card,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        marginBottom: Spacing.sm,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        overflow: 'hidden',
        gap: Spacing.sm,
    },
    eventAccent: {
        width: 4,
        height: '100%',
        borderRadius: 2,
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
    },
    eventInfo: { flex: 1, paddingLeft: Spacing.sm },
    eventTitle: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.text },
    eventSub: { fontSize: FontSizes.sm, color: Colors.textMuted, marginTop: 2 },
    eventTime: { fontSize: FontSizes.sm, color: Colors.primaryLight, fontWeight: '600', marginTop: 2 },
    categoryTag: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.full,
    },
    categoryTagText: { fontSize: FontSizes.xs, fontWeight: '700' },
});

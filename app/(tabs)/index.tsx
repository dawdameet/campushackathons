import CategoryPill from '@/components/CategoryPill';
import EventCard from '@/components/EventCard';
import SearchBar from '@/components/SearchBar';
import { api } from '@/constants/api';
import { BorderRadius, Colors, FontSizes, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const CATEGORIES = [
    { label: 'All', value: '', color: Colors.primary },
    { label: 'Technical', value: 'Technical', color: Colors.technical },
    { label: 'Cultural', value: 'Cultural', color: Colors.cultural },
    { label: 'Sports', value: 'Sports', color: Colors.sports },
];

export default function HomeScreen() {
    const [events, setEvents] = useState<any[]>([]);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const { user, logout } = useAuth();
    const router = useRouter();

    const fetchEvents = useCallback(async () => {
        try {
            const params = new URLSearchParams();
            if (search) params.append('search', search);
            if (category) params.append('category', category);
            const url = `${api.events}?${params.toString()}`;
            const res = await fetch(url);
            const data = await res.json();
            setEvents(data);
        } catch (err) {
            console.error('Failed to fetch events:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [search, category]);

    useFocusEffect(
        useCallback(() => {
            fetchEvents();
        }, [fetchEvents])
    );

    useEffect(() => {
        const timer = setTimeout(() => fetchEvents(), 300);
        return () => clearTimeout(timer);
    }, [search, category]);

    const now = new Date();
    const upcomingEvents = events.filter(e => new Date(e.dateStart) > now);
    const ongoingEvents = events.filter(e => new Date(e.dateStart) <= now && new Date(e.dateEnd) >= now);
    const pastEvents = events.filter(e => new Date(e.dateEnd) < now);

    const onRefresh = () => {
        setRefreshing(true);
        fetchEvents();
    };

    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
            >
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greeting}>Hello, {user?.name || 'Student'}</Text>
                        <Text style={styles.subtitle}>Discover amazing events</Text>
                    </View>
                    <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
                        <Ionicons name="log-out-outline" size={20} color={Colors.textMuted} />
                    </TouchableOpacity>
                </View>

                {/* Search */}
                <View style={styles.searchSection}>
                    <SearchBar value={search} onChangeText={setSearch} />
                </View>

                {/* Categories */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
                    {CATEGORIES.map(cat => (
                        <CategoryPill
                            key={cat.value}
                            label={cat.label}
                            active={category === cat.value}
                            color={cat.color}
                            onPress={() => setCategory(cat.value)}
                        />
                    ))}
                </ScrollView>

                {loading ? (
                    <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 60 }} />
                ) : (
                    <>
                        {/* Stats row */}
                        <View style={styles.statsRow}>
                            <View style={[styles.statCard, { borderColor: Colors.primary + '40' }]}>
                                <Text style={[styles.statNumber, { color: Colors.primary }]}>{events.length}</Text>
                                <Text style={styles.statLabel}>Total Events</Text>
                            </View>
                            <View style={[styles.statCard, { borderColor: Colors.success + '40' }]}>
                                <Text style={[styles.statNumber, { color: Colors.success }]}>{upcomingEvents.length}</Text>
                                <Text style={styles.statLabel}>Upcoming</Text>
                            </View>
                            <View style={[styles.statCard, { borderColor: Colors.cultural + '40' }]}>
                                <Text style={[styles.statNumber, { color: Colors.cultural }]}>{ongoingEvents.length}</Text>
                                <Text style={styles.statLabel}>Ongoing</Text>
                            </View>
                        </View>

                        {/* Ongoing Events */}
                        {ongoingEvents.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}><Ionicons name="radio" size={16} color={Colors.error} /> Happening Now</Text>
                                {ongoingEvents.map(event => (
                                    <EventCard
                                        key={event.id}
                                        event={event}
                                        onPress={() => router.push(`/event/${event.id}`)}
                                    />
                                ))}
                            </View>
                        )}

                        {/* Upcoming Events */}
                        {upcomingEvents.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}><Ionicons name="rocket" size={16} color={Colors.primary} /> Upcoming Events</Text>
                                {upcomingEvents.map(event => (
                                    <EventCard
                                        key={event.id}
                                        event={event}
                                        onPress={() => router.push(`/event/${event.id}`)}
                                    />
                                ))}
                            </View>
                        )}

                        {/* Past Events */}
                        {pastEvents.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}><Ionicons name="time" size={16} color={Colors.textMuted} /> Past Events</Text>
                                {pastEvents.map(event => (
                                    <EventCard
                                        key={event.id}
                                        event={event}
                                        onPress={() => router.push(`/event/${event.id}`)}
                                        compact
                                    />
                                ))}
                            </View>
                        )}

                        {events.length === 0 && (
                            <View style={styles.emptyState}>
                                <Ionicons name="search" size={48} color={Colors.textMuted} />
                                <Text style={styles.emptyText}>No events found</Text>
                                <Text style={styles.emptySubtext}>Try changing your search or filters</Text>
                            </View>
                        )}
                    </>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scroll: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: Spacing.xxl,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.xxl + 16,
        paddingBottom: Spacing.md,
    },
    greeting: {
        fontSize: FontSizes.xxl,
        fontWeight: '800',
        color: Colors.text,
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: FontSizes.md,
        color: Colors.textMuted,
        marginTop: Spacing.xs,
    },
    logoutBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.glassBorder,
    },
    logoutText: {
        fontSize: 18,
        color: Colors.textMuted,
    },
    searchSection: {
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.md,
    },
    categoryScroll: {
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.lg,
    },
    statsRow: {
        flexDirection: 'row',
        paddingHorizontal: Spacing.lg,
        gap: Spacing.sm,
        marginBottom: Spacing.lg,
    },
    statCard: {
        flex: 1,
        backgroundColor: Colors.card,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        alignItems: 'center',
        borderWidth: 1,
    },
    statNumber: {
        fontSize: FontSizes.xxl,
        fontWeight: '800',
    },
    statLabel: {
        fontSize: FontSizes.xs,
        color: Colors.textMuted,
        fontWeight: '600',
        marginTop: 2,
    },
    section: {
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.lg,
    },
    sectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: '700',
        color: Colors.text,
        marginBottom: Spacing.md,
    },
    emptyState: {
        alignItems: 'center',
        paddingTop: Spacing.xxl * 2,
    },
    emptyEmoji: {
        fontSize: 48,
        marginBottom: Spacing.md,
    },
    emptyText: {
        fontSize: FontSizes.xl,
        fontWeight: '700',
        color: Colors.text,
    },
    emptySubtext: {
        fontSize: FontSizes.md,
        color: Colors.textMuted,
        marginTop: Spacing.xs,
    },
});

import { BorderRadius, Colors, FontSizes, Shadows, Spacing } from '@/constants/theme';
import React from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface EventCardProps {
    event: {
        id: string;
        title: string;
        clubName: string;
        type: string;
        category: string;
        dateStart: string;
        dateEnd: string;
        venue: string;
        currentParticipants: number;
        maxParticipants: number;
        image?: string;
    };
    onPress: () => void;
    compact?: boolean;
}

const { width } = Dimensions.get('window');

export default function EventCard({ event, onPress, compact }: EventCardProps) {
    const startDate = new Date(event.dateStart);
    const month = startDate.toLocaleString('en-US', { month: 'short' }).toUpperCase();
    const day = startDate.getDate();
    const time = startDate.toLocaleString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

    const categoryColor = event.category === 'Technical'
        ? Colors.technical
        : event.category === 'Cultural'
            ? Colors.cultural
            : Colors.sports;

    const fillPercent = Math.min((event.currentParticipants / event.maxParticipants) * 100, 100);

    if (compact) {
        return (
            <TouchableOpacity style={styles.compactCard} onPress={onPress} activeOpacity={0.8}>
                <View style={[styles.dateBox, { backgroundColor: categoryColor + '20' }]}>
                    <Text style={[styles.dateMonth, { color: categoryColor }]}>{month}</Text>
                    <Text style={[styles.dateDay, { color: categoryColor }]}>{day}</Text>
                </View>
                <View style={styles.compactInfo}>
                    <Text style={styles.compactTitle} numberOfLines={1}>{event.title}</Text>
                    <Text style={styles.compactSub}>{event.clubName} • {time}</Text>
                </View>
                <View style={[styles.categoryDot, { backgroundColor: categoryColor }]} />
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
            {/* Gradient accent top bar */}
            <View style={[styles.accentBar, { backgroundColor: categoryColor }]} />

            <View style={styles.cardContent}>
                {/* Header row */}
                <View style={styles.headerRow}>
                    <View style={[styles.categoryBadge, { backgroundColor: categoryColor + '20', borderColor: categoryColor + '40' }]}>
                        <Text style={[styles.categoryText, { color: categoryColor }]}>{event.category}</Text>
                    </View>
                    <View style={[styles.typeBadge]}>
                        <Text style={styles.typeText}>{event.type}</Text>
                    </View>
                </View>

                {/* Title */}
                <Text style={styles.title} numberOfLines={2}>{event.title}</Text>

                {/* Club name */}
                <Text style={styles.clubName}>by {event.clubName}</Text>

                {/* Details row */}
                <View style={styles.detailsRow}>
                    <View style={styles.detailItem}>
                        <Text style={styles.detailIcon}>📅</Text>
                        <Text style={styles.detailText}>{month} {day} • {time}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Text style={styles.detailIcon}>📍</Text>
                        <Text style={styles.detailText} numberOfLines={1}>{event.venue}</Text>
                    </View>
                </View>

                {/* Capacity bar */}
                <View style={styles.capacityContainer}>
                    <View style={styles.capacityBar}>
                        <View style={[styles.capacityFill, { width: `${fillPercent}%`, backgroundColor: categoryColor }]} />
                    </View>
                    <Text style={styles.capacityText}>
                        {event.currentParticipants}/{event.maxParticipants} spots
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.card,
        borderRadius: BorderRadius.lg,
        marginBottom: Spacing.md,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        overflow: 'hidden',
        ...Shadows.card,
    },
    accentBar: {
        height: 3,
        width: '100%',
    },
    cardContent: {
        padding: Spacing.md,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.sm,
        gap: Spacing.sm,
    },
    categoryBadge: {
        paddingHorizontal: Spacing.sm + 2,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.full,
        borderWidth: 1,
    },
    categoryText: {
        fontSize: FontSizes.xs,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    typeBadge: {
        paddingHorizontal: Spacing.sm + 2,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.full,
        backgroundColor: Colors.glassBg,
        borderWidth: 1,
        borderColor: Colors.glassBorder,
    },
    typeText: {
        fontSize: FontSizes.xs,
        color: Colors.textSecondary,
        fontWeight: '600',
    },
    title: {
        fontSize: FontSizes.xl,
        fontWeight: '700',
        color: Colors.text,
        marginBottom: Spacing.xs,
        letterSpacing: -0.3,
    },
    clubName: {
        fontSize: FontSizes.sm,
        color: Colors.textMuted,
        marginBottom: Spacing.md,
    },
    detailsRow: {
        gap: Spacing.sm,
        marginBottom: Spacing.md,
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    detailIcon: {
        fontSize: FontSizes.sm,
    },
    detailText: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        flex: 1,
    },
    capacityContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    capacityBar: {
        flex: 1,
        height: 4,
        backgroundColor: Colors.surfaceLight,
        borderRadius: BorderRadius.full,
        overflow: 'hidden',
    },
    capacityFill: {
        height: '100%',
        borderRadius: BorderRadius.full,
    },
    capacityText: {
        fontSize: FontSizes.xs,
        color: Colors.textMuted,
        fontWeight: '600',
    },
    // Compact styles
    compactCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.card,
        borderRadius: BorderRadius.md,
        padding: Spacing.sm + 2,
        marginBottom: Spacing.sm,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        gap: Spacing.sm + 2,
    },
    dateBox: {
        width: 48,
        height: 48,
        borderRadius: BorderRadius.sm,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dateMonth: {
        fontSize: FontSizes.xs,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    dateDay: {
        fontSize: FontSizes.lg,
        fontWeight: '800',
        lineHeight: 20,
    },
    compactInfo: {
        flex: 1,
    },
    compactTitle: {
        fontSize: FontSizes.md,
        fontWeight: '600',
        color: Colors.text,
    },
    compactSub: {
        fontSize: FontSizes.sm,
        color: Colors.textMuted,
        marginTop: 2,
    },
    categoryDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
});

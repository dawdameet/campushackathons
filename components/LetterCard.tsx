import { BorderRadius, Colors, FontSizes, Shadows, Spacing } from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import StatusBadge from './StatusBadge';

interface LetterCardProps {
    letter: {
        id: string;
        eventTitle: string;
        clubName: string;
        dateStart: string;
        dateEnd: string;
        status: 'active' | 'revoked';
        generatedAt: string;
        sapId: string;
        userName: string;
    };
    onPress?: () => void;
}

export default function LetterCard({ letter, onPress }: LetterCardProps) {
    const start = new Date(letter.dateStart);
    const end = new Date(letter.dateEnd);
    const formatDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    return (
        <TouchableOpacity
            style={[styles.card, letter.status === 'revoked' && styles.revokedCard]}
            onPress={onPress}
            activeOpacity={0.85}
        >
            {/* Status accent */}
            <View style={[styles.accent, { backgroundColor: letter.status === 'active' ? Colors.success : Colors.error }]} />

            <View style={styles.content}>
                <View style={styles.headerRow}>
                    <Text style={styles.icon}>📜</Text>
                    <StatusBadge status={letter.status} />
                </View>

                <Text style={styles.eventTitle}>{letter.eventTitle}</Text>
                <Text style={styles.clubName}>{letter.clubName}</Text>

                <View style={styles.divider} />

                <View style={styles.infoRow}>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoLabel}>Student</Text>
                        <Text style={styles.infoValue}>{letter.userName}</Text>
                    </View>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoLabel}>SAP ID</Text>
                        <Text style={styles.infoValue}>{letter.sapId}</Text>
                    </View>
                </View>

                <View style={styles.dateRow}>
                    <Text style={styles.dateLabel}>Event Period:</Text>
                    <Text style={styles.dateValue}>{formatDate(start)} — {formatDate(end)}</Text>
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
    revokedCard: {
        opacity: 0.6,
        borderColor: Colors.error + '30',
    },
    accent: {
        height: 3,
        width: '100%',
    },
    content: {
        padding: Spacing.md,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    icon: {
        fontSize: 24,
    },
    eventTitle: {
        fontSize: FontSizes.lg,
        fontWeight: '700',
        color: Colors.text,
        marginBottom: 2,
    },
    clubName: {
        fontSize: FontSizes.sm,
        color: Colors.textMuted,
        marginBottom: Spacing.sm,
    },
    divider: {
        height: 1,
        backgroundColor: Colors.glassBorder,
        marginVertical: Spacing.sm,
    },
    infoRow: {
        flexDirection: 'row',
        gap: Spacing.xl,
        marginBottom: Spacing.sm,
    },
    infoItem: {},
    infoLabel: {
        fontSize: FontSizes.xs,
        color: Colors.textMuted,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    infoValue: {
        fontSize: FontSizes.md,
        color: Colors.text,
        fontWeight: '500',
        marginTop: 2,
    },
    dateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    dateLabel: {
        fontSize: FontSizes.xs,
        color: Colors.textMuted,
        fontWeight: '600',
    },
    dateValue: {
        fontSize: FontSizes.sm,
        color: Colors.primaryLight,
        fontWeight: '600',
    },
});

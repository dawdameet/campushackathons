import { BorderRadius, Colors, FontSizes, Spacing } from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface StatusBadgeProps {
    status: 'pending' | 'accepted' | 'rejected' | 'active' | 'revoked' | 'approved';
    size?: 'sm' | 'md';
}

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
    pending: { bg: Colors.warning + '20', text: Colors.warning },
    accepted: { bg: Colors.success + '20', text: Colors.success },
    approved: { bg: Colors.success + '20', text: Colors.success },
    rejected: { bg: Colors.error + '20', text: Colors.error },
    active: { bg: Colors.success + '20', text: Colors.success },
    revoked: { bg: Colors.error + '20', text: Colors.error },
};

export default function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
    const colors = STATUS_COLORS[status] || STATUS_COLORS.pending;
    const isSmall = size === 'sm';

    return (
        <View style={[styles.badge, { backgroundColor: colors.bg }, isSmall && styles.badgeSm]}>
            <View style={[styles.dot, { backgroundColor: colors.text }]} />
            <Text style={[styles.text, { color: colors.text }, isSmall && styles.textSm]}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.sm + 2,
        paddingVertical: Spacing.xs + 2,
        borderRadius: BorderRadius.full,
        gap: Spacing.xs + 2,
    },
    badgeSm: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    text: {
        fontSize: FontSizes.sm,
        fontWeight: '700',
        textTransform: 'capitalize',
    },
    textSm: {
        fontSize: FontSizes.xs,
    },
});

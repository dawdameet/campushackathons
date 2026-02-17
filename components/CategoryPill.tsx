import { BorderRadius, Colors, FontSizes, Spacing } from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

interface CategoryPillProps {
    label: string;
    active: boolean;
    color?: string;
    onPress: () => void;
}

export default function CategoryPill({ label, active, color, onPress }: CategoryPillProps) {
    const pillColor = color || Colors.primary;

    return (
        <TouchableOpacity
            style={[
                styles.pill,
                active
                    ? { backgroundColor: pillColor, borderColor: pillColor }
                    : { backgroundColor: 'transparent', borderColor: Colors.glassBorder },
            ]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <Text
                style={[
                    styles.label,
                    { color: active ? '#FFFFFF' : Colors.textSecondary },
                ]}
            >
                {label}
            </Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    pill: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        borderWidth: 1.5,
        marginRight: Spacing.sm,
    },
    label: {
        fontSize: FontSizes.sm,
        fontWeight: '600',
    },
});

import { BorderRadius, Colors, FontSizes, Spacing } from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface SearchBarProps {
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
}

export default function SearchBar({ value, onChangeText, placeholder }: SearchBarProps) {
    return (
        <View style={styles.container}>
            <Text style={styles.icon}>🔍</Text>
            <TextInput
                style={styles.input}
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder || 'Search events...'}
                placeholderTextColor={Colors.textMuted}
                selectionColor={Colors.primary}
            />
            {value.length > 0 && (
                <TouchableOpacity onPress={() => onChangeText('')} style={styles.clearBtn}>
                    <Text style={styles.clearText}>✕</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surfaceLight,
        borderRadius: BorderRadius.xl,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm + 2,
        borderWidth: 1,
        borderColor: Colors.glassBorder,
        gap: Spacing.sm,
    },
    icon: {
        fontSize: FontSizes.md,
    },
    input: {
        flex: 1,
        color: Colors.text,
        fontSize: FontSizes.md,
        padding: 0,
    },
    clearBtn: {
        padding: Spacing.xs,
    },
    clearText: {
        color: Colors.textMuted,
        fontSize: FontSizes.sm,
    },
});

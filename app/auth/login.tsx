import { BorderRadius, Colors, FontSizes, Shadows, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView, Platform, ScrollView,
    StyleSheet,
    Text, TextInput, TouchableOpacity,
    View,
} from 'react-native';

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login, isLoading } = useAuth();
    const router = useRouter();

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }
        const result = await login(email, password);
        if (result.success) {
            router.replace('/');
        } else {
            Alert.alert('Login Failed', result.error);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                {/* Hero Section */}
                <View style={styles.heroSection}>
                    <View style={styles.logoContainer}>
                        <Text style={styles.logoEmoji}>🎓</Text>
                        <View style={styles.logoPulse} />
                    </View>
                    <Text style={styles.appName}>CampusConnect</Text>
                    <Text style={styles.tagline}>Your College Event Hub</Text>
                </View>

                {/* Login Form */}
                <View style={styles.formCard}>
                    <Text style={styles.formTitle}>Welcome Back</Text>
                    <Text style={styles.formSubtitle}>Sign in to continue</Text>

                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Email</Text>
                        <View style={styles.inputWrapper}>
                            <Text style={styles.inputIcon}>📧</Text>
                            <TextInput
                                style={styles.input}
                                value={email}
                                onChangeText={setEmail}
                                placeholder="you@college.edu"
                                placeholderTextColor={Colors.textMuted}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                selectionColor={Colors.primary}
                            />
                        </View>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Password</Text>
                        <View style={styles.inputWrapper}>
                            <Text style={styles.inputIcon}>🔒</Text>
                            <TextInput
                                style={styles.input}
                                value={password}
                                onChangeText={setPassword}
                                placeholder="••••••••"
                                placeholderTextColor={Colors.textMuted}
                                secureTextEntry
                                selectionColor={Colors.primary}
                            />
                        </View>
                    </View>

                    <TouchableOpacity
                        style={[styles.loginButton, isLoading && styles.buttonDisabled]}
                        onPress={handleLogin}
                        disabled={isLoading}
                        activeOpacity={0.85}
                    >
                        {isLoading ? (
                            <ActivityIndicator color="#FFF" />
                        ) : (
                            <Text style={styles.loginButtonText}>Sign In</Text>
                        )}
                    </TouchableOpacity>

                    <View style={styles.divider}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>OR</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    {/* Quick login buttons */}
                    <View style={styles.quickLogins}>
                        <TouchableOpacity
                            style={styles.quickBtn}
                            onPress={() => {
                                setEmail('admin@campus.com');
                                setPassword('admin123');
                            }}
                        >
                            <Text style={styles.quickBtnEmoji}>🛡️</Text>
                            <Text style={styles.quickBtnText}>Admin Demo</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={styles.registerLink}
                        onPress={() => router.push('/auth/register')}
                    >
                        <Text style={styles.registerText}>
                            Don't have an account?{' '}
                            <Text style={styles.registerHighlight}>Sign Up</Text>
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: Spacing.lg,
    },
    heroSection: {
        alignItems: 'center',
        marginBottom: Spacing.xl,
    },
    logoContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.primary + '20',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.md,
        ...Shadows.glow,
    },
    logoPulse: {
        position: 'absolute',
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 2,
        borderColor: Colors.primary + '30',
    },
    logoEmoji: {
        fontSize: 36,
    },
    appName: {
        fontSize: FontSizes.xxxl,
        fontWeight: '800',
        color: Colors.text,
        letterSpacing: -1,
    },
    tagline: {
        fontSize: FontSizes.md,
        color: Colors.textMuted,
        marginTop: Spacing.xs,
    },
    formCard: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.xl,
        padding: Spacing.lg,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        ...Shadows.card,
    },
    formTitle: {
        fontSize: FontSizes.xxl,
        fontWeight: '700',
        color: Colors.text,
        marginBottom: Spacing.xs,
    },
    formSubtitle: {
        fontSize: FontSizes.md,
        color: Colors.textMuted,
        marginBottom: Spacing.lg,
    },
    inputGroup: {
        marginBottom: Spacing.md,
    },
    inputLabel: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        fontWeight: '600',
        marginBottom: Spacing.sm,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surfaceLight,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.glassBorder,
        paddingHorizontal: Spacing.md,
        gap: Spacing.sm,
    },
    inputIcon: {
        fontSize: FontSizes.md,
    },
    input: {
        flex: 1,
        color: Colors.text,
        fontSize: FontSizes.md,
        paddingVertical: Spacing.md,
    },
    loginButton: {
        backgroundColor: Colors.primary,
        borderRadius: BorderRadius.md,
        paddingVertical: Spacing.md + 2,
        alignItems: 'center',
        marginTop: Spacing.md,
        ...Shadows.glow,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    loginButtonText: {
        color: '#FFFFFF',
        fontSize: FontSizes.lg,
        fontWeight: '700',
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: Spacing.lg,
        gap: Spacing.sm,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: Colors.glassBorder,
    },
    dividerText: {
        fontSize: FontSizes.xs,
        color: Colors.textMuted,
        fontWeight: '600',
    },
    quickLogins: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: Spacing.sm,
    },
    quickBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surfaceLight,
        borderRadius: BorderRadius.md,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm + 2,
        borderWidth: 1,
        borderColor: Colors.glassBorder,
        gap: Spacing.sm,
    },
    quickBtnEmoji: {
        fontSize: FontSizes.md,
    },
    quickBtnText: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        fontWeight: '600',
    },
    registerLink: {
        alignItems: 'center',
        marginTop: Spacing.lg,
    },
    registerText: {
        fontSize: FontSizes.md,
        color: Colors.textMuted,
    },
    registerHighlight: {
        color: Colors.primary,
        fontWeight: '700',
    },
});

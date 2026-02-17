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

type Role = 'student' | 'club';

export default function RegisterScreen() {
    const [role, setRole] = useState<Role>('student');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [sapId, setSapId] = useState('');
    const [collegeId, setCollegeId] = useState('');
    const [clubName, setClubName] = useState('');
    const [leadSapIds, setLeadSapIds] = useState('');
    const { register, isLoading } = useAuth();
    const router = useRouter();

    const handleRegister = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Email and password are required');
            return;
        }

        let formData: any = { email, password, role };

        if (role === 'student') {
            if (!name || !sapId || !collegeId) {
                Alert.alert('Error', 'All fields are required for students');
                return;
            }
            formData = { ...formData, name, sapId, collegeId };
        } else {
            if (!clubName || !collegeId) {
                Alert.alert('Error', 'Club name and college ID are required');
                return;
            }
            formData = {
                ...formData,
                clubName,
                name: clubName,
                collegeId,
                sapId,
                leadSapIds: leadSapIds.split(',').map(s => s.trim()).filter(Boolean),
            };
        }

        const result = await register(formData);
        if (result.success) {
            router.replace('/');
        } else {
            Alert.alert('Registration Failed', result.error);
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
                {/* Back button */}
                <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                    <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>

                <Text style={styles.pageTitle}>Create Account</Text>
                <Text style={styles.pageSubtitle}>Join CampusConnect today</Text>

                {/* Role Selector */}
                <View style={styles.roleSelector}>
                    <TouchableOpacity
                        style={[styles.roleBtn, role === 'student' && styles.roleBtnActive]}
                        onPress={() => setRole('student')}
                    >
                        <Text style={styles.roleEmoji}>🎓</Text>
                        <Text style={[styles.roleText, role === 'student' && styles.roleTextActive]}>
                            Student
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.roleBtn, role === 'club' && styles.roleBtnActive]}
                        onPress={() => setRole('club')}
                    >
                        <Text style={styles.roleEmoji}>🏛️</Text>
                        <Text style={[styles.roleText, role === 'club' && styles.roleTextActive]}>
                            Club / Committee
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Form */}
                <View style={styles.formCard}>
                    {role === 'student' ? (
                        <>
                            <InputField label="Full Name" value={name} onChangeText={setName} icon="👤" placeholder="John Doe" />
                            <InputField label="SAP ID" value={sapId} onChangeText={setSapId} icon="🆔" placeholder="5000XXXXX" />
                            <InputField label="College ID" value={collegeId} onChangeText={setCollegeId} icon="🏫" placeholder="CS2024001" />
                        </>
                    ) : (
                        <>
                            <InputField label="Club Name" value={clubName} onChangeText={setClubName} icon="🏛️" placeholder="TechNova" />
                            <InputField label="College ID" value={collegeId} onChangeText={setCollegeId} icon="🏫" placeholder="CLUB001" />
                            <InputField label="Lead SAP IDs" value={leadSapIds} onChangeText={setLeadSapIds} icon="👥" placeholder="ID1, ID2 (comma separated)" />
                        </>
                    )}

                    <InputField label="Email" value={email} onChangeText={setEmail} icon="📧" placeholder="you@college.edu" keyboard="email-address" />
                    <InputField label="Password" value={password} onChangeText={setPassword} icon="🔒" placeholder="••••••••" secure />

                    <TouchableOpacity
                        style={[styles.registerButton, isLoading && styles.buttonDisabled]}
                        onPress={handleRegister}
                        disabled={isLoading}
                        activeOpacity={0.85}
                    >
                        {isLoading ? (
                            <ActivityIndicator color="#FFF" />
                        ) : (
                            <Text style={styles.registerButtonText}>
                                {role === 'student' ? 'Create Student Account' : 'Register Club'}
                            </Text>
                        )}
                    </TouchableOpacity>

                    {role === 'club' && (
                        <View style={styles.noteBox}>
                            <Text style={styles.noteText}>
                                ⓘ Club registrations require admin approval before you can create events.
                            </Text>
                        </View>
                    )}
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

function InputField({ label, value, onChangeText, icon, placeholder, secure, keyboard }: any) {
    return (
        <View style={inputStyles.group}>
            <Text style={inputStyles.label}>{label}</Text>
            <View style={inputStyles.wrapper}>
                <Text style={inputStyles.icon}>{icon}</Text>
                <TextInput
                    style={inputStyles.input}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={Colors.textMuted}
                    secureTextEntry={secure}
                    keyboardType={keyboard || 'default'}
                    autoCapitalize="none"
                    selectionColor={Colors.primary}
                />
            </View>
        </View>
    );
}

const inputStyles = StyleSheet.create({
    group: { marginBottom: Spacing.md },
    label: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        fontWeight: '600',
        marginBottom: Spacing.sm,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    wrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surfaceLight,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.glassBorder,
        paddingHorizontal: Spacing.md,
        gap: Spacing.sm,
    },
    icon: { fontSize: FontSizes.md },
    input: {
        flex: 1,
        color: Colors.text,
        fontSize: FontSizes.md,
        paddingVertical: Spacing.md,
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollContent: {
        flexGrow: 1,
        padding: Spacing.lg,
        paddingTop: Spacing.xxl + 16,
    },
    backBtn: {
        marginBottom: Spacing.md,
    },
    backText: {
        color: Colors.primary,
        fontSize: FontSizes.md,
        fontWeight: '600',
    },
    pageTitle: {
        fontSize: FontSizes.xxxl,
        fontWeight: '800',
        color: Colors.text,
        letterSpacing: -1,
    },
    pageSubtitle: {
        fontSize: FontSizes.md,
        color: Colors.textMuted,
        marginTop: Spacing.xs,
        marginBottom: Spacing.lg,
    },
    roleSelector: {
        flexDirection: 'row',
        gap: Spacing.sm,
        marginBottom: Spacing.lg,
    },
    roleBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.md,
        paddingVertical: Spacing.md,
        borderWidth: 1.5,
        borderColor: Colors.glassBorder,
        gap: Spacing.sm,
    },
    roleBtnActive: {
        borderColor: Colors.primary,
        backgroundColor: Colors.primary + '15',
    },
    roleEmoji: {
        fontSize: 20,
    },
    roleText: {
        fontSize: FontSizes.md,
        color: Colors.textMuted,
        fontWeight: '600',
    },
    roleTextActive: {
        color: Colors.primary,
    },
    formCard: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.xl,
        padding: Spacing.lg,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        ...Shadows.card,
    },
    registerButton: {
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
    registerButtonText: {
        color: '#FFFFFF',
        fontSize: FontSizes.lg,
        fontWeight: '700',
    },
    noteBox: {
        backgroundColor: Colors.warning + '10',
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        marginTop: Spacing.md,
        borderWidth: 1,
        borderColor: Colors.warning + '30',
    },
    noteText: {
        fontSize: FontSizes.sm,
        color: Colors.warning,
        lineHeight: 18,
    },
});

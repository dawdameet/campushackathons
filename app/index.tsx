import { Colors, FontSizes, Shadows, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export default function Index() {
  const { user } = useAuth();
  const router = useRouter();
  const [ready, setReady] = useState(false);

  // Wait a tick so the navigator is mounted before navigating
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready) return;

    if (user) {
      if (user.role === 'admin') {
        router.replace('/admin' as any);
      } else if (user.role === 'club') {
        router.replace('/club' as any);
      } else {
        router.replace('/(tabs)' as any);
      }
    } else {
      router.replace('/auth/login' as any);
    }
  }, [user, ready]);

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Ionicons name="school" size={36} color={Colors.primary} />
      </View>
      <Text style={styles.appName}>CampusConnect</Text>
      <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: Spacing.lg }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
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
  logoEmoji: {
    fontSize: 36,
  },
  appName: {
    fontSize: FontSizes.xxl,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: -0.5,
  },
});

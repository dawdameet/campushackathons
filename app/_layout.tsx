import { Colors } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

function AuthGate({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    const firstSegment = String(segments[0] ?? '');
    const inAuth = firstSegment === 'auth';

    // Don't redirect if we're on auth or on the splash index
    if (inAuth || firstSegment === '') return;

    if (!user) {
      // Logged out but viewing a protected screen → redirect to login
      router.replace('/auth/login' as any);
    }
  }, [user, segments]);

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <AuthGate>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Colors.background },
            animation: 'slide_from_right',
          }}
        />
      </AuthGate>
    </AuthProvider>
  );
}

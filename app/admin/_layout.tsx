import { Colors, FontSizes } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';

export default function AdminLayout() {
    return (
        <Tabs screenOptions={{ headerShown: false, tabBarStyle: s.bar, tabBarActiveTintColor: Colors.primary, tabBarInactiveTintColor: Colors.textMuted, tabBarLabelStyle: s.lbl }}>
            <Tabs.Screen name="index" options={{ title: 'Dashboard', tabBarIcon: ({ color, size }) => <Ionicons name="stats-chart" size={size} color={color} /> }} />
            <Tabs.Screen name="clubs" options={{ title: 'Clubs', tabBarIcon: ({ color, size }) => <Ionicons name="business" size={size} color={color} /> }} />
            <Tabs.Screen name="students" options={{ title: 'Students', tabBarIcon: ({ color, size }) => <Ionicons name="school" size={size} color={color} /> }} />
        </Tabs>
    );
}
const s = StyleSheet.create({
    bar: { backgroundColor: Colors.surface, borderTopColor: Colors.cardBorder, borderTopWidth: 1, height: 65, paddingBottom: 8, paddingTop: 8 },
    lbl: { fontSize: FontSizes.xs, fontWeight: '600' },
});

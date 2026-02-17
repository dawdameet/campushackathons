import { Colors, FontSizes } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';

export default function ClubLayout() {
    return (
        <Tabs screenOptions={{ headerShown: false, tabBarStyle: s.bar, tabBarActiveTintColor: Colors.primary, tabBarInactiveTintColor: Colors.textMuted, tabBarLabelStyle: s.lbl }}>
            <Tabs.Screen name="index" options={{ title: 'Events', tabBarIcon: ({ color, size }) => <Ionicons name="list" size={size} color={color} /> }} />
            <Tabs.Screen name="create" options={{ title: 'Create', tabBarIcon: ({ color, size }) => <Ionicons name="add-circle" size={size} color={color} /> }} />
            <Tabs.Screen name="applicants" options={{ title: 'Applicants', tabBarIcon: ({ color, size }) => <Ionicons name="people" size={size} color={color} /> }} />
        </Tabs>
    );
}
const s = StyleSheet.create({
    bar: { backgroundColor: Colors.surface, borderTopColor: Colors.cardBorder, borderTopWidth: 1, height: 65, paddingBottom: 8, paddingTop: 8 },
    lbl: { fontSize: FontSizes.xs, fontWeight: '600' },
});

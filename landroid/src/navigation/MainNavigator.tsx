import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { StyleSheet, Platform } from 'react-native';
import MapScreen from '../screens/map/MapScreen';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import DocumentsScreen from '../screens/documents/DocumentsScreen';
import { COLORS } from '../constants/theme';

export type MainTabParamList = {
    Map: undefined;
    Dashboard: undefined;
    Documents: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_ICONS: Record<string, { default: string; focused: string }> = {
    Map: { default: 'map-outline', focused: 'map' },
    Dashboard: { default: 'stats-chart-outline', focused: 'stats-chart' },
    Documents: { default: 'document-text-outline', focused: 'document-text' },
};

const MainNavigator: React.FC = () => {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: 'rgba(13,17,23,0.92)',
                    borderTopColor: 'rgba(255,255,255,0.06)',
                    borderTopWidth: 1,
                    height: 72,
                    paddingBottom: Platform.OS === 'ios' ? 24 : 10,
                    paddingTop: 8,
                    position: 'absolute',
                },
                tabBarActiveTintColor: COLORS.accent,
                tabBarInactiveTintColor: 'rgba(255,255,255,0.35)',
                tabBarLabelStyle: {
                    fontSize: 10,
                    fontWeight: '600',
                    letterSpacing: 0.5,
                },
                tabBarIcon: ({ focused, color, size }) => {
                    const icons = TAB_ICONS[route.name];
                    const iconName = focused ? icons.focused : icons.default;
                    return (
                        <Ionicons
                            name={iconName as any}
                            size={22}
                            color={color}
                        />
                    );
                },
            })}
        >
            <Tab.Screen name="Map" component={MapScreen} />
            <Tab.Screen name="Dashboard" component={DashboardScreen} />
            <Tab.Screen name="Documents" component={DocumentsScreen} />
        </Tab.Navigator>
    );
};

export default MainNavigator;

import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import useAppStore from '../store/useAppStore';
import { ActivityIndicator, View, StyleSheet } from 'react-native';

export type RootStackParamList = {
    Auth: undefined;
    Main: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator: React.FC = () => {
    const {
        firebaseUser,
        userRole,
        isAuthLoading,
        setAuthLoading,
    } = useAppStore();

    useEffect(() => {
        // Pure dummy mode: no external auth listeners
        const timer = setTimeout(() => {
            setAuthLoading(false);
        }, 500);
        return () => clearTimeout(timer);
    }, []);

    if (isAuthLoading) {
        return (
            <View style={styles.loader}>
                <ActivityIndicator size="large" color="#52B788" />
            </View>
        );
    }

    // User is authenticated and has a role → go straight to main app
    const isAuthenticated = Boolean(firebaseUser) && Boolean(userRole);

    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            {isAuthenticated ? (
                <Stack.Screen name="Main" component={MainNavigator} />
            ) : (
                <Stack.Screen name="Auth" component={AuthNavigator} />
            )}
        </Stack.Navigator>
    );
};

const styles = StyleSheet.create({
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#0D1117',
    },
});

export default RootNavigator;

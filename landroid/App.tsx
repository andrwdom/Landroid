import React, { useEffect, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { View, Text } from 'react-native';
import RootNavigator from './src/navigation/RootNavigator';
SplashScreen.preventAutoHideAsync();

export default function App(): React.JSX.Element | null {
    const [fontsLoaded] = useFonts({
        'coolvetica-rg': require('./assets/fonts/coolvetica  font/coolvetica rg.ttf'),
        'coolvetica-condensed': require('./assets/fonts/coolvetica  font/coolvetica condensed rg.ttf'),
        'coolvetica-compressed': require('./assets/fonts/coolvetica  font/coolvetica compressed rg.ttf'),
        'coolvetica-crammed': require('./assets/fonts/coolvetica  font/coolvetica crammed rg.ttf'),
    });

    const onLayoutRootView = useCallback(async () => {
        if (fontsLoaded) {
            await SplashScreen.hideAsync();
        }
    }, [fontsLoaded]);

    if (!fontsLoaded) {
        return (
            <View style={{ flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ color: '#fff' }}>Loading fonts...</Text>
            </View>
        );
    }

    return (
        <SafeAreaProvider>
            <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
                <NavigationContainer>
                    <StatusBar style="light" />
                    <RootNavigator />
                </NavigationContainer>
            </View>
        </SafeAreaProvider>
    );
}

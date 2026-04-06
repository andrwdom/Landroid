import React, { useRef, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    Animated,
    RefreshControl,
    StatusBar,
    SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import HealthScoreCard from '../../components/HealthScoreCard';
import SignalCard, { SignalCardProps } from '../../components/SignalCard';
import { FONTS, COLORS } from '../../constants/theme';

const SIGNALS: SignalCardProps[] = [
    { title: 'NDVI', value: 0.42, trend: 'down', confidence: 78 },
    { title: 'Rainfall', value: '9% below normal', trend: 'down', confidence: 82 },
    { title: 'Soil pH', value: 6.8, trend: 'stable', confidence: 91 },
    { title: 'Temperature', value: '32\u00B0C', trend: 'up', confidence: 85 },
];

const DashboardScreen: React.FC = () => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(20)).current;
    const [refreshing, setRefreshing] = React.useState(false);

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
            Animated.timing(translateY, { toValue: 0, duration: 800, useNativeDriver: true }),
        ]).start();
    }, []);

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 2000);
    }, []);

    return (
        <SafeAreaView style={styles.root}>
            <StatusBar barStyle="light-content" />
            <LinearGradient
                colors={['#0a1f10', COLORS.darkBg]}
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 0.4 }}
            />

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.accent} />
                }
            >
                <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY }] }}>
                    <View style={styles.header}>
                        <View>
                            <Text style={styles.heading}>Intelligence</Text>
                            <Text style={styles.subheading}>Sector 7G  |  Aerial Scan Active</Text>
                        </View>
                        <View style={styles.dateBadge}>
                            <Text style={styles.dateText}>APR 06</Text>
                        </View>
                    </View>

                    <HealthScoreCard score={58} />

                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Environmental Signals</Text>
                        <View style={styles.pulseDot} />
                    </View>

                    <View style={styles.signalGrid}>
                        {SIGNALS.map((signal) => (
                            <SignalCard key={signal.title} {...signal} />
                        ))}
                    </View>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>
                            SATELLITE: SENTINEL-2 L2A  |  SOIL: ISRIC V2.0{'\n'}
                            LAST SCAN: 12:45 UTC
                        </Text>
                    </View>
                </Animated.View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: COLORS.darkBg },
    scroll: { flex: 1 },
    content: { padding: 24, paddingBottom: 100 },
    header: {
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: 28, marginTop: 10,
    },
    heading: {
        fontSize: 36, fontFamily: FONTS.heading,
        color: COLORS.textPrimary, letterSpacing: 0.5,
    },
    subheading: {
        fontSize: 12, color: COLORS.accent, fontWeight: '600',
        marginTop: 2, letterSpacing: 1,
    },
    dateBadge: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12,
        borderWidth: 1, borderColor: COLORS.borderSubtle,
    },
    dateText: { fontSize: 12, fontWeight: '800', color: COLORS.textPrimary },
    sectionHeader: {
        flexDirection: 'row', alignItems: 'center',
        marginBottom: 16, marginTop: 32, gap: 8,
    },
    sectionTitle: {
        fontSize: 12, fontWeight: '700', color: COLORS.textTertiary,
        textTransform: 'uppercase', letterSpacing: 1.5,
    },
    pulseDot: {
        width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.accent,
        shadowColor: COLORS.accent, shadowOpacity: 0.8, shadowRadius: 4,
    },
    signalGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    footer: {
        marginTop: 40, paddingTop: 20, borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.05)',
    },
    footerText: {
        fontSize: 10, color: COLORS.textMuted, textAlign: 'center',
        lineHeight: 16, letterSpacing: 1, fontWeight: '500',
    },
});

export default DashboardScreen;

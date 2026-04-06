import React, { useRef, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Animated,
    StatusBar,
    Image,
    Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AuroraBackground from '../../components/AuroraBackground';
import LiquidGlassContainer from '../../components/LiquidGlassContainer';
import { Ionicons } from '@expo/vector-icons';
import useAppStore, { UserRole, DummyUser } from '../../store/useAppStore';
import { FONTS, COLORS } from '../../constants/theme';

const LoginScreen: React.FC = () => {
    const { setFirebaseUser, setUserRole } = useAppStore();

    // ── Animations ──
    const fadeCard = useRef(new Animated.Value(0)).current;
    const slideCard = useRef(new Animated.Value(40)).current;
    const fadeTagline = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeCard, {
                toValue: 1, duration: 900, delay: 300, useNativeDriver: true,
            }),
            Animated.timing(slideCard, {
                toValue: 0, duration: 900, delay: 300, useNativeDriver: true,
            }),
            Animated.timing(fadeTagline, {
                toValue: 1, duration: 800, delay: 900, useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const handleDummyLogin = (role: UserRole) => {
        // Create a dummy user
        const dummyUser: DummyUser = { uid: `dummy_${role}_123`, email: `demo@${role}.com` };
        setFirebaseUser(dummyUser);
        setUserRole(role);
    };

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

            {/* ── Aurora shader background ── */}
            <LinearGradient
                colors={['#020c03', '#0a1f10', '#0d2818', '#000000']}
                style={StyleSheet.absoluteFill}
            />
            <AuroraBackground
                colorStops={['#52B788', '#7cff67', '#0d2818']}
                amplitude={1.0}
                blend={0.5}
                speed={1}
            />

            <View style={styles.centeredWrapper}>
                {/* ── Animated liquid glass card ── */}
                <Animated.View
                    style={[
                        styles.cardOuter,
                        { opacity: fadeCard, transform: [{ translateY: slideCard }] },
                    ]}
                >
                    <LiquidGlassContainer intensity={45} borderRadius={32} padding={0}>
                        <View style={styles.glassCardInner}>
                            {/* ── Logo cluster ── */}
                            <View style={styles.logoCluster}>
                                <View style={styles.logoRing}>
                                    <Image
                                        source={require('../../../assets/logo.png')}
                                        style={styles.brandLogo}
                                        resizeMode="contain"
                                    />
                                </View>
                                <Text style={styles.appName}>Landroid</Text>
                                <Animated.Text style={[styles.tagline, { opacity: fadeTagline }]}>
                                    AI-Powered Land Intelligence
                                </Animated.Text>
                            </View>

                            <Text style={styles.loginTitle}>Select Role to Login</Text>

                            {/* ── Role Buttons ── */}
                            <TouchableOpacity
                                style={styles.roleBtnConsultant}
                                onPress={() => handleDummyLogin('land_consultant')}
                                activeOpacity={0.85}
                            >
                                <View style={styles.btnInner}>
                                    <Ionicons name="briefcase" size={20} color="#fff" />
                                    <Text style={styles.btnTextConsultant}>Land Consultant (Admin)</Text>
                                </View>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.roleBtnOwner}
                                onPress={() => handleDummyLogin('landowner')}
                                activeOpacity={0.85}
                            >
                                <View style={styles.btnInner}>
                                    <Ionicons name="leaf" size={20} color={COLORS.textPrimary} />
                                    <Text style={styles.btnTextOwner}>Landowner (User)</Text>
                                </View>
                            </TouchableOpacity>
                        </View>
                    </LiquidGlassContainer>
                </Animated.View>

                <Animated.Text style={[styles.legal, { opacity: fadeTagline }]}>
                    Dummy prototype mode.{'\n'}No real authentication required.
                </Animated.Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#000' },

    centeredWrapper: {
        flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24,
    },

    cardOuter: {
        width: '100%', maxWidth: 400, borderRadius: 32, overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)', // iPhone edge shine
    },
    glassCardInner: {
        paddingHorizontal: 28, paddingTop: 40, paddingBottom: 36,
    },

    logoCluster: { alignItems: 'center', marginBottom: 36 },
    logoRing: {
        width: 84, height: 84, borderRadius: 42,
        backgroundColor: 'rgba(82,183,136,0.15)',
        borderWidth: 1, borderColor: 'rgba(82,183,136,0.3)',
        justifyContent: 'center', alignItems: 'center', marginBottom: 16,
        shadowColor: '#52B788', shadowOpacity: 0.5, shadowRadius: 20,
    },
    brandLogo: { width: 44, height: 44 }, // Removed tintColor to retain logo colour
    appName: {
        fontSize: 38, fontFamily: FONTS.heading,
        color: '#FFFFFF', letterSpacing: 1.2,
    },
    tagline: {
        fontSize: 12, color: COLORS.accent, marginTop: 6,
        letterSpacing: 2, fontWeight: '600', textTransform: 'uppercase',
    },

    loginTitle: {
        fontSize: 16, fontWeight: '600', color: 'rgba(255,255,255,0.7)',
        textAlign: 'center', marginBottom: 20, letterSpacing: 0.5,
    },

    roleBtnConsultant: {
        borderRadius: 16, paddingVertical: 18, alignItems: 'center',
        backgroundColor: COLORS.accent,
        shadowColor: COLORS.accent, shadowOpacity: 0.4, shadowRadius: 16,
        shadowOffset: { width: 0, height: 6 }, elevation: 8,
        marginBottom: 16,
    },
    btnTextConsultant: { fontSize: 16, fontWeight: '700', color: '#FFFFFF', letterSpacing: 0.4 },

    roleBtnOwner: {
        backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 16,
        paddingVertical: 18, alignItems: 'center',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
    },
    btnTextOwner: { fontSize: 16, fontWeight: '600', color: COLORS.textPrimary, letterSpacing: 0.4 },

    btnInner: { flexDirection: 'row', alignItems: 'center', gap: 12 },

    legal: {
        fontSize: 12, color: 'rgba(255,255,255,0.4)', textAlign: 'center',
        marginTop: 32, lineHeight: 18, letterSpacing: 0.3,
    },
});

export default LoginScreen;

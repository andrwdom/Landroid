import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
    Animated,

    StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AuroraBackground from '../../components/AuroraBackground';
import LiquidGlassContainer from '../../components/LiquidGlassContainer';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import useAppStore from '../../store/useAppStore';
import {
    getProfileByFirebaseUid,
    createProfile,
    updateProfileRole,
} from '../../services/supabase';
import { FONTS, COLORS } from '../../constants/theme';


type RoleOption = 'land_consultant' | 'landowner';

const ROLES: { value: RoleOption; label: string; description: string; iconName: string }[] = [
    {
        value: 'land_consultant',
        label: 'Land Consultant',
        description: 'Expert analysis, multi-parcel management, and client reporting tools.',
        iconName: 'office-building-outline',
    },
    {
        value: 'landowner',
        label: 'Landowner',
        description: 'Monitor your own soil health, track rainfall, and view satellite insights.',
        iconName: 'sprout-outline',
    },
];

const RoleSelectScreen: React.FC = () => {
    const { firebaseUser, setUserRole } = useAppStore();
    const [selectedRole, setSelectedRole] = useState<RoleOption | null>(null);
    const [loading, setLoading] = useState<boolean>(false);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const glowPulse = useRef(new Animated.Value(0.3)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
        ]).start();

        Animated.loop(
            Animated.sequence([
                Animated.timing(glowPulse, { toValue: 0.7, duration: 2500, useNativeDriver: true }),
                Animated.timing(glowPulse, { toValue: 0.3, duration: 2500, useNativeDriver: true }),
            ]),
        ).start();
    }, []);

    const handleConfirm = async (): Promise<void> => {
        if (!selectedRole || !firebaseUser) return;
        setLoading(true);
        // Simulate a short delay
        setTimeout(() => {
            setUserRole(selectedRole);
            setLoading(false);
        }, 800);
    };

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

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

            <Animated.View style={[styles.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
                <View style={styles.header}>
                    <Text style={styles.title}>Define your role</Text>
                    <Text style={styles.subtitle}>
                        Personalize your experience. This cannot be{'\n'}changed later.
                    </Text>
                </View>

                {ROLES.map((role) => {
                    const isSelected = selectedRole === role.value;
                    return (
                        <TouchableOpacity
                            key={role.value}
                            onPress={() => setSelectedRole(role.value)}
                            activeOpacity={0.9}
                            style={styles.cardWrapper}
                        >
                            <LiquidGlassContainer
                                intensity={isSelected ? 40 : 18}
                                borderRadius={24}
                                padding={20}
                                style={isSelected ? styles.roleCardActive : undefined}
                            >
                                <View style={styles.roleRow}>
                                    <View style={[styles.iconContainer, isSelected && styles.iconContainerActive]}>
                                        <MaterialCommunityIcons
                                            name={role.iconName as any}
                                            size={28}
                                            color={isSelected ? COLORS.accent : COLORS.textTertiary}
                                        />
                                    </View>
                                    <View style={styles.roleTextWrapper}>
                                        <Text style={[styles.roleLabel, isSelected && styles.roleLabelActive]}>{role.label}</Text>
                                        <Text style={styles.roleDescription}>{role.description}</Text>
                                    </View>
                                    {isSelected && (
                                        <View style={styles.selectionIndicator}>
                                            <Ionicons name="checkmark" size={14} color={COLORS.accent} />
                                        </View>
                                    )}
                                </View>
                            </LiquidGlassContainer>
                        </TouchableOpacity>
                    );
                })}

                <TouchableOpacity
                    style={[styles.confirmBtn, !selectedRole && styles.confirmBtnDisabled]}
                    onPress={handleConfirm}
                    disabled={!selectedRole || loading}
                >
                    <LinearGradient
                        colors={selectedRole ? [COLORS.accent, COLORS.accentDark] : ['#2D3748', '#1A202C']}
                        style={styles.btnGradient}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <View style={styles.btnInner}>
                                <Text style={styles.confirmBtnText}>Complete Profile</Text>
                                <Ionicons name="arrow-forward" size={18} color="#fff" />
                            </View>
                        )}
                    </LinearGradient>
                </TouchableOpacity>
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#000' },
    container: { flex: 1, paddingHorizontal: 24, justifyContent: 'center', paddingTop: 60 },
    header: { marginBottom: 40 },
    title: {
        fontSize: 36, fontFamily: FONTS.heading,
        color: COLORS.textPrimary, letterSpacing: 0.5, marginBottom: 10,
    },
    subtitle: { fontSize: 15, color: COLORS.textTertiary, lineHeight: 22 },

    cardWrapper: { marginBottom: 16 },
    roleCardActive: {
        borderColor: COLORS.borderActive,
    },
    roleRow: {
        flexDirection: 'row', alignItems: 'center',
    },
    iconContainer: {
        width: 60, height: 60, borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.05)',
        justifyContent: 'center', alignItems: 'center', marginRight: 16,
    },
    iconContainerActive: { backgroundColor: 'rgba(82,183,136,0.15)' },
    roleTextWrapper: { flex: 1 },
    roleLabel: {
        fontSize: 18, fontWeight: '700',
        color: 'rgba(255,255,255,0.8)', marginBottom: 4,
    },
    roleLabelActive: { color: COLORS.accent },
    roleDescription: { fontSize: 13, color: COLORS.textTertiary, lineHeight: 18 },

    confirmBtn: {
        marginTop: 20, borderRadius: 16, overflow: 'hidden', height: 60,
        shadowColor: COLORS.accent, shadowOpacity: 0.3, shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 }, elevation: 8,
    },
    confirmBtnDisabled: { opacity: 0.5, shadowOpacity: 0 },
    btnGradient: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    btnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    confirmBtnText: { fontSize: 16, fontWeight: '700', color: '#fff', letterSpacing: 0.5 },

    selectionIndicator: {
        width: 24, height: 24, borderRadius: 12,
        borderWidth: 2, borderColor: COLORS.accent,
        justifyContent: 'center', alignItems: 'center',
        backgroundColor: 'rgba(82,183,136,0.15)',
    },
});

export default RoleSelectScreen;

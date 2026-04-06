import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { FONTS, COLORS } from '../constants/theme';

export type Trend = 'up' | 'down' | 'stable';

export interface SignalCardProps {
    title: string;
    value: string | number;
    trend: Trend;
    confidence: number;
    unit?: string;
}

const TREND_CONFIG: Record<Trend, { iconName: string; color: string }> = {
    up: { iconName: 'chevron-up', color: COLORS.warning },
    down: { iconName: 'chevron-down', color: COLORS.danger },
    stable: { iconName: 'remove-outline', color: COLORS.success },
};

const SignalCard: React.FC<SignalCardProps> = ({
    title, value, trend, confidence, unit,
}) => {
    const { iconName, color: trendColor } = TREND_CONFIG[trend];

    return (
        <View style={styles.cardWrapper}>
            <BlurView intensity={15} tint="dark" style={styles.card}>
                <View style={styles.glassInner} />
                <Text style={styles.title}>{title}</Text>
                <View style={styles.valueRow}>
                    <Text style={styles.value}>
                        {value}
                        {unit ? <Text style={styles.unit}> {unit}</Text> : null}
                    </Text>
                    <View style={[styles.trendBadge, { backgroundColor: `${trendColor}15` }]}>
                        <Ionicons name={iconName as any} size={16} color={trendColor} />
                    </View>
                </View>
                <View style={styles.confidenceRow}>
                    <View style={styles.confidenceTrack}>
                        <View
                            style={[
                                styles.confidenceFill,
                                { width: `${confidence}%`, backgroundColor: trendColor },
                            ]}
                        />
                    </View>
                    <Text style={styles.confidenceLabel}>{confidence}%</Text>
                </View>
            </BlurView>
        </View>
    );
};

const styles = StyleSheet.create({
    cardWrapper: {
        borderRadius: 20, overflow: 'hidden', flex: 1, minWidth: '47%',
        borderWidth: 1, borderColor: COLORS.borderSubtle,
    },
    card: { padding: 16 },
    glassInner: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: COLORS.cardBg,
    },
    title: {
        fontSize: 10, fontWeight: '700', color: COLORS.textTertiary,
        textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10,
    },
    valueRow: {
        flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between', marginBottom: 12,
    },
    value: {
        fontSize: 22, fontFamily: FONTS.heading,
        color: COLORS.textPrimary, flexShrink: 1,
    },
    unit: { fontSize: 14, fontWeight: '400', color: COLORS.textTertiary },
    trendBadge: {
        width: 28, height: 28, borderRadius: 14,
        justifyContent: 'center', alignItems: 'center',
    },
    confidenceRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    confidenceTrack: {
        flex: 1, height: 3, backgroundColor: 'rgba(255,255,255,0.06)',
        borderRadius: 2, overflow: 'hidden',
    },
    confidenceFill: { height: '100%', borderRadius: 2 },
    confidenceLabel: { fontSize: 10, color: COLORS.textTertiary, minWidth: 30, textAlign: 'right' },
});

export default SignalCard;

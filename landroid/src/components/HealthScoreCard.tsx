import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { BlurView } from 'expo-blur';
import { FONTS, COLORS } from '../constants/theme';

interface HealthScoreCardProps {
    score: number;
}

function getLabel(score: number): { text: string; color: string } {
    if (score >= 70) return { text: 'Healthy', color: COLORS.success };
    if (score >= 40) return { text: 'Moderate', color: COLORS.warning };
    return { text: 'At Risk', color: COLORS.danger };
}

const RADIUS = 54;
const STROKE_WIDTH = 8;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const HealthScoreCard: React.FC<HealthScoreCardProps> = ({ score }) => {
    const clampedScore = Math.min(100, Math.max(0, score));
    const { text: label, color } = getLabel(clampedScore);
    const progress = ((100 - clampedScore) / 100) * CIRCUMFERENCE;

    return (
        <View style={styles.cardWrapper}>
            <BlurView intensity={20} tint="dark" style={styles.card}>
                <View style={styles.glassInner} />
                <Text style={styles.heading}>LAND HEALTH SCORE</Text>
                <View style={styles.row}>
                    <Svg width={140} height={140} viewBox="0 0 140 140">
                        <G rotation="-90" origin="70, 70">
                            <Circle
                                cx={70} cy={70} r={RADIUS}
                                stroke="rgba(255,255,255,0.06)"
                                strokeWidth={STROKE_WIDTH} fill="none"
                            />
                            <Circle
                                cx={70} cy={70} r={RADIUS}
                                stroke={color} strokeWidth={STROKE_WIDTH} fill="none"
                                strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                                strokeDashoffset={progress} strokeLinecap="round"
                            />
                        </G>
                    </Svg>
                    <View style={styles.scoreOverlay}>
                        <Text style={[styles.score, { color }]}>{clampedScore}</Text>
                    </View>
                    <View style={styles.scoreText}>
                        <Text style={[styles.label, { color }]}>{label}</Text>
                        <Text style={styles.sub}>out of 100</Text>
                    </View>
                </View>
                <Text style={styles.description}>
                    Composite of NDVI, rainfall, soil quality, and temperature signals.
                </Text>
            </BlurView>
        </View>
    );
};

const styles = StyleSheet.create({
    cardWrapper: {
        borderRadius: 24, overflow: 'hidden', marginBottom: 16,
        borderWidth: 1, borderColor: COLORS.borderSubtle,
    },
    card: { padding: 20 },
    glassInner: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: COLORS.cardBg,
    },
    heading: {
        fontSize: 11, fontWeight: '700', color: COLORS.textTertiary,
        textTransform: 'uppercase', letterSpacing: 2, marginBottom: 16,
    },
    row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    scoreOverlay: {
        position: 'absolute', left: 0, width: 140, height: 140,
        justifyContent: 'center', alignItems: 'center',
    },
    score: {
        fontSize: 48, fontFamily: FONTS.heading, lineHeight: 52,
    },
    scoreText: { flex: 1, alignItems: 'flex-start' },
    label: { fontSize: 20, fontFamily: FONTS.heading, marginTop: 2 },
    sub: { fontSize: 12, color: COLORS.textTertiary, marginTop: 4 },
    description: { fontSize: 12, color: COLORS.textTertiary, marginTop: 16, lineHeight: 18 },
});

export default HealthScoreCard;

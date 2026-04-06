import React, { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

interface LiquidGlassContainerProps {
    children: ReactNode;
    intensity?: number;
    borderRadius?: number;
    padding?: number;
    style?: ViewStyle;
}

/**
 * A premium frosted "liquid glass" container with layered transparency,
 * inner glow border, and subtle refraction-like gradients.
 */
export default function LiquidGlassContainer({
    children,
    intensity = 35,
    borderRadius = 28,
    padding = 28,
    style,
}: LiquidGlassContainerProps) {
    return (
        <View style={[styles.outer, { borderRadius }, style]}>
            {/* Frosted glass base */}
            <BlurView
                intensity={intensity}
                tint="dark"
                style={[styles.blur, { borderRadius }]}
            >
                {/* Inner refraction gradient — subtle top-left light */}
                <LinearGradient
                    colors={[
                        'rgba(255,255,255,0.12)',
                        'rgba(255,255,255,0.04)',
                        'rgba(255,255,255,0.0)',
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[StyleSheet.absoluteFill, { borderRadius }]}
                />

                {/* Inner glow border */}
                <View
                    style={[
                        styles.innerBorder,
                        { borderRadius },
                    ]}
                />

                {/* Content */}
                <View style={[styles.content, { padding }]}>
                    {children}
                </View>
            </BlurView>
        </View>
    );
}

const styles = StyleSheet.create({
    outer: {
        overflow: 'hidden',
        // Liquid shadow
        shadowColor: '#000',
        shadowOpacity: 0.5,
        shadowRadius: 30,
        shadowOffset: { width: 0, height: 16 },
        elevation: 20,
    },
    blur: {
        overflow: 'hidden',
        backgroundColor: 'rgba(255,255,255,0.06)',
    },
    innerBorder: {
        ...StyleSheet.absoluteFillObject,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.12)',
        // Top edge brighter for "liquid light" effect
        borderTopColor: 'rgba(255,255,255,0.22)',
        borderLeftColor: 'rgba(255,255,255,0.15)',
    },
    content: {
        position: 'relative',
        zIndex: 1,
    },
});

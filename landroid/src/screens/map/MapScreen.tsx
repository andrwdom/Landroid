import React, { useRef, useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Animated,
    Dimensions,
    ActivityIndicator,
    Platform,
} from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { BlurView } from 'expo-blur';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MAP_HTML } from '../../constants/mapHTML';
import useAppStore from '../../store/useAppStore';
import { FONTS, COLORS } from '../../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type LayerId = 'satellite' | 'boundary' | 'ndvi';

interface LayerState {
    satellite: boolean;
    boundary: boolean;
    ndvi: boolean;
}

const LAYER_CHIPS: { id: LayerId; label: string; iconName: string }[] = [
    { id: 'satellite', label: 'Satellite', iconName: 'satellite-variant' },
    { id: 'boundary', label: 'Boundary', iconName: 'vector-square' },
    { id: 'ndvi', label: 'NDVI', iconName: 'leaf' },
];

const MapScreen: React.FC = () => {
    const webViewRef = useRef<WebView>(null);
    const [mapReady, setMapReady] = useState<boolean>(false);
    const [layers, setLayers] = useState<LayerState>({
        satellite: true,
        boundary: true,
        ndvi: false,
    });
    const { activeParcel } = useAppStore();

    const uiOpacity = useRef(new Animated.Value(0)).current;
    const headerSlide = useRef(new Animated.Value(-20)).current;

    useEffect(() => {
        if (mapReady) {
            Animated.parallel([
                Animated.timing(uiOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
                Animated.timing(headerSlide, { toValue: 0, duration: 600, useNativeDriver: true }),
            ]).start();
        }
    }, [mapReady]);

    const postToMap = (payload: object): void => {
        const json = JSON.stringify(payload);
        webViewRef.current?.injectJavaScript(
            `(function(){ var e = new MessageEvent('message', { data: '${json.replace(/'/g, "\\'")}' }); document.dispatchEvent(e); window.dispatchEvent(e); })();true;`,
        );
    };

    const handleToggleLayer = (layerId: LayerId): void => {
        const newVisible = !layers[layerId];
        setLayers((prev) => ({ ...prev, [layerId]: newVisible }));
        postToMap({ type: 'TOGGLE_LAYER', layerId, visible: newVisible });
    };

    const handleMessage = (event: WebViewMessageEvent): void => {
        const raw = event.nativeEvent.data;
        let msg: unknown;
        try { msg = JSON.parse(raw); } catch { msg = raw; }
        if (msg === 'MAP_READY') {
            setMapReady(true);
            if (activeParcel) {
                postToMap({ type: 'ADD_BOUNDARY', geojson: activeParcel.geojson });
            }
        }
    };

    return (
        <View style={styles.root}>
            <WebView
                ref={webViewRef}
                source={{ html: MAP_HTML }}
                style={[styles.map, { backgroundColor: COLORS.darkBg }]}
                javaScriptEnabled
                domStorageEnabled
                originWhitelist={['*']}
                onMessage={handleMessage}
            />

            {/* ── Top HUD Header ── */}
            <Animated.View style={[styles.headerContainer, { opacity: uiOpacity, transform: [{ translateY: headerSlide }] }]}>
                <BlurView intensity={40} tint="dark" style={styles.headerGlass}>
                    <View style={styles.headerInfo}>
                        <Text style={styles.headerLabel}>PARCEL INTELLIGENCE</Text>
                        <Text style={styles.parcelName}>{activeParcel?.name || 'Scanning active sector...'}</Text>
                    </View>
                    <View style={styles.aiBadge}>
                        <MaterialCommunityIcons name="chip" size={12} color={COLORS.accent} />
                        <Text style={styles.aiText}>AI</Text>
                    </View>
                </BlurView>
            </Animated.View>

            {/* ── Telemetry HUD ── */}
            <Animated.View style={[styles.telemetry, { opacity: uiOpacity }]}>
                <Text style={styles.telemetryText}>ALT: 12.4KM  |  SCAN: S2-L2A</Text>
            </Animated.View>

            {/* ── Bottom Control Panel ── */}
            <Animated.View style={[styles.controlsContainer, { opacity: uiOpacity }]}>
                <BlurView intensity={60} tint="dark" style={styles.controlsGlass}>
                    <View style={styles.chipRow}>
                        {LAYER_CHIPS.map(({ id, label, iconName }) => (
                            <TouchableOpacity
                                key={id}
                                onPress={() => handleToggleLayer(id)}
                                activeOpacity={0.7}
                                style={[styles.chip, layers[id] && styles.chipActive]}
                            >
                                <MaterialCommunityIcons
                                    name={iconName as any}
                                    size={18}
                                    color={layers[id] ? '#FFF' : COLORS.textTertiary}
                                />
                                <Text style={[styles.chipText, layers[id] && styles.chipTextActive]}>{label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </BlurView>
            </Animated.View>

            {/* ── Loading Shade ── */}
            {!mapReady && (
                <View style={styles.loadingShade}>
                    <ActivityIndicator size="large" color={COLORS.accent} />
                    <Text style={styles.loadingText}>Initializing Earth Intelligence...</Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: COLORS.darkBg },
    map: { flex: 1 },

    headerContainer: { position: 'absolute', top: 50, left: 20, right: 20, zIndex: 10 },
    headerGlass: {
        borderRadius: 20, padding: 16, flexDirection: 'row',
        alignItems: 'center', justifyContent: 'space-between',
        borderWidth: 1, borderColor: COLORS.borderSubtle, overflow: 'hidden',
    },
    headerInfo: { flex: 1 },
    headerLabel: {
        fontSize: 10, fontWeight: '700', color: COLORS.accent,
        letterSpacing: 2, marginBottom: 4,
    },
    parcelName: {
        fontSize: 18, fontFamily: FONTS.heading, color: COLORS.textPrimary,
    },
    aiBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        backgroundColor: 'rgba(82,183,136,0.2)',
        paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8,
        borderWidth: 1, borderColor: COLORS.accentBorder,
    },
    aiText: { fontSize: 10, fontWeight: '900', color: COLORS.accent },

    telemetry: { position: 'absolute', top: 130, left: 24, zIndex: 5 },
    telemetryText: {
        fontSize: 10, fontWeight: '500', color: COLORS.textTertiary,
        letterSpacing: 1.5, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    },

    controlsContainer: { position: 'absolute', bottom: 90, left: 20, right: 20 },
    controlsGlass: {
        borderRadius: 24, padding: 12, borderWidth: 1,
        borderColor: COLORS.borderSubtle, overflow: 'hidden',
    },
    chipRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
    chip: {
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: 12, borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.05)', gap: 6,
    },
    chipActive: {
        backgroundColor: 'rgba(82,183,136,0.15)',
        borderColor: 'rgba(82,183,136,0.3)', borderWidth: 1,
    },
    chipText: { fontSize: 12, color: COLORS.textTertiary, fontWeight: '600' },
    chipTextActive: { color: '#FFF' },

    loadingShade: {
        ...StyleSheet.absoluteFillObject, backgroundColor: COLORS.darkBg,
        justifyContent: 'center', alignItems: 'center', zIndex: 100,
    },
    loadingText: { color: COLORS.textTertiary, marginTop: 16, fontSize: 13, letterSpacing: 1 },
});

export default MapScreen;

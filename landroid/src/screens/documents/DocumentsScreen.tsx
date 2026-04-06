import React, { useRef, useEffect } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    Animated,
    TextInput,
    StatusBar,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { FONTS, COLORS } from '../../constants/theme';

interface DocumentItem {
    id: string;
    name: string;
    type: string;
    size: string;
    date: string;
    iconName: string;
}

const PLACEHOLDER_DOCS: DocumentItem[] = [
    { id: '1', name: 'Soil Analysis Report Q1 2026', type: 'PDF', size: '1.2 MB', date: '12 Mar 2026', iconName: 'file-pdf-box' },
    { id: '2', name: 'Land Boundary Survey', type: 'GeoJSON', size: '48 KB', date: '5 Mar 2026', iconName: 'map-marker-path' },
    { id: '3', name: 'Rainfall Data Export', type: 'CSV', size: '320 KB', date: '28 Feb 2026', iconName: 'file-table-outline' },
    { id: '4', name: 'NDVI Composite Jan 2026', type: 'TIFF', size: '18.4 MB', date: '15 Jan 2026', iconName: 'image-filter-hdr' },
    { id: '5', name: 'Consultant Report \u2014 Parcel A', type: 'PDF', size: '890 KB', date: '3 Jan 2026', iconName: 'clipboard-text-outline' },
];

const DocumentCard: React.FC<{ item: DocumentItem; index: number }> = ({ item, index }) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1, duration: 500, delay: index * 100, useNativeDriver: true,
        }).start();
    }, []);

    return (
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: fadeAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}>
            <TouchableOpacity activeOpacity={0.8} style={styles.cardWrapper}>
                <BlurView intensity={15} tint="dark" style={styles.cardGlass}>
                    <View style={styles.iconContainer}>
                        <MaterialCommunityIcons
                            name={item.iconName as any}
                            size={24}
                            color={COLORS.textSecondary}
                        />
                    </View>
                    <View style={styles.docBody}>
                        <Text style={styles.docName} numberOfLines={1}>{item.name}</Text>
                        <Text style={styles.docMeta}>
                            {item.type}  {'\u2022'}  {item.size}  {'\u2022'}  {item.date}
                        </Text>
                    </View>
                    <TouchableOpacity style={styles.actionBtn}>
                        <Ionicons name="download-outline" size={18} color={COLORS.textTertiary} />
                    </TouchableOpacity>
                </BlurView>
            </TouchableOpacity>
        </Animated.View>
    );
};

const DocumentsScreen: React.FC = () => {
    return (
        <SafeAreaView style={styles.root}>
            <StatusBar barStyle="light-content" />
            <LinearGradient
                colors={['#0a1f10', COLORS.darkBg]}
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 0.3 }}
            />

            <View style={styles.header}>
                <View>
                    <Text style={styles.heading}>Secure Vault</Text>
                    <Text style={styles.subheading}>5 Assets Encrypted & Offline</Text>
                </View>
                <TouchableOpacity style={styles.uploadBtnCircle}>
                    <Ionicons name="add" size={24} color="#FFF" />
                </TouchableOpacity>
            </View>

            <View style={styles.searchContainer}>
                <BlurView intensity={30} tint="dark" style={styles.searchGlass}>
                    <Ionicons name="search" size={18} color={COLORS.textTertiary} style={{ marginRight: 12 }} />
                    <TextInput
                        placeholder="Search land records..."
                        placeholderTextColor={COLORS.textTertiary}
                        style={styles.searchInput}
                    />
                </BlurView>
            </View>

            <FlatList<DocumentItem>
                data={PLACEHOLDER_DOCS}
                keyExtractor={(item) => item.id}
                renderItem={({ item, index }) => <DocumentCard item={item} index={index} />}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: COLORS.darkBg },
    header: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        paddingHorizontal: 24, marginTop: 20, marginBottom: 24,
    },
    heading: {
        fontSize: 36, fontFamily: FONTS.heading,
        color: COLORS.textPrimary, letterSpacing: 0.5,
    },
    subheading: { fontSize: 13, color: COLORS.accent, fontWeight: '600', marginTop: 2 },
    uploadBtnCircle: {
        width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.accent,
        justifyContent: 'center', alignItems: 'center', elevation: 10,
        shadowColor: COLORS.accent, shadowOpacity: 0.4, shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
    },
    searchContainer: { paddingHorizontal: 24, marginBottom: 24 },
    searchGlass: {
        flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16,
        height: 54, borderRadius: 16, borderWidth: 1,
        borderColor: COLORS.borderSubtle, overflow: 'hidden',
    },
    searchInput: { flex: 1, color: COLORS.textPrimary, fontSize: 15, fontWeight: '500' },
    list: { paddingHorizontal: 24, paddingBottom: 100 },
    cardWrapper: {
        borderRadius: 20, overflow: 'hidden', borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    cardGlass: { flexDirection: 'row', alignItems: 'center', padding: 16 },
    iconContainer: {
        width: 50, height: 50, borderRadius: 14,
        backgroundColor: 'rgba(255,255,255,0.05)',
        justifyContent: 'center', alignItems: 'center', marginRight: 16,
    },
    docBody: { flex: 1 },
    docName: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
    docMeta: { fontSize: 12, color: COLORS.textTertiary, fontWeight: '500' },
    actionBtn: {
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.05)',
        justifyContent: 'center', alignItems: 'center',
    },
});

export default DocumentsScreen;

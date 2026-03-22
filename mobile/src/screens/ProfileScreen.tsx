import React from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    Image, StatusBar, SafeAreaView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
    background: '#F0F4FA',
    white: '#FFFFFF',
    blue: '#1A3A8F',
    blueLight: '#EBF0FF',
    textPrimary: '#0A1B3D',
    textSecondary: '#6B7A99',
    border: '#E8EDF5',
    red: '#EF4444',
    green: '#22c55e',
};

const vitals = [
    { icon: 'heart', color: '#EF4444', label: 'HEART RATE', value: '72', unit: 'bpm', sub: '↘ -2% from yesterday', subColor: COLORS.green },
    { icon: 'fitness', color: COLORS.blue, label: 'BLOOD PRESSURE', value: '118/79', unit: '', badge: 'OPTIMAL' },
    { icon: 'moon', color: '#8B5CF6', label: 'SLEEP', value: '7h 42m', unit: '', sub: 'SI: Deep sleep: 2h 15m' },
    { icon: 'scale', color: '#92400e', label: 'WEIGHT', value: '168.4', unit: 'lbs', sub: '', bottom: true },
];

const insights = [
    { icon: 'document-text', label: 'Medical History', sub: 'Past diagnoses and surgeries' },
    { icon: 'shield-checkmark', label: 'Vaccination Records', sub: 'Up to date: Influenza 2023' },
    { icon: 'flask', label: 'Lab Results', sub: 'Last updated: 2 weeks ago' },
];

const settings = [
    { icon: 'person', label: 'Personal Information', sub: 'Email, phone, and home address' },
    { icon: 'card', label: 'Insurance & Billing', sub: 'Cigna - Plan #77629-PX' },
    { icon: 'shield', label: 'Security & Privacy', sub: '2FA enabled, HIPAA compliance' },
];

function ListItem({ icon, label, sub }: { icon: string; label: string; sub: string }) {
    return (
        <TouchableOpacity style={styles.listItem}>
            <View style={styles.listIcon}>
                <Ionicons name={icon as any} size={18} color={COLORS.blue} />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={styles.listLabel}>{label}</Text>
                <Text style={styles.listSub}>{sub}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
        </TouchableOpacity>
    );
}

export default function ProfileScreen() {
    return (
        <SafeAreaView style={styles.safe}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity>
                    <Ionicons name="menu" size={24} color={COLORS.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.logo}>Auxo</Text>
                <TouchableOpacity style={styles.avatarBtn}>
                    <Ionicons name="person" size={20} color={COLORS.white} />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

                {/* Profile Header */}
                <View style={styles.profileHeader}>
                    <View style={styles.avatarWrap}>
                        <Image source={require('../../assets/dr_aria.png')} style={styles.profileAvatar} />
                        <TouchableOpacity style={styles.editBadge}>
                            <Ionicons name="pencil" size={12} color={COLORS.white} />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.userName}>Alexander Sterling</Text>
                    <Text style={styles.patientId}>Patient ID: #AX-86291</Text>
                </View>

                <View style={styles.section}>
                    {/* Health Vitals */}
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Health Vitals</Text>
                        <TouchableOpacity style={styles.syncBtn}>
                            <View style={styles.syncDot} />
                            <Text style={styles.syncText}>LIVE SYNC</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.vitalsGrid}>
                        {vitals.map((v, i) => (
                            <View key={i} style={[styles.vitalTile, i % 2 === 1 && { marginLeft: 8 }]}>
                                <View style={styles.vitalTileHeader}>
                                    <Ionicons name={v.icon as any} size={14} color={v.color} />
                                    <Text style={styles.vitalTileLabel}>{v.label}</Text>
                                </View>
                                <Text style={styles.vitalTileValue}>
                                    {v.value}
                                    {v.unit ? <Text style={styles.vitalTileUnit}> {v.unit}</Text> : null}
                                </Text>
                                {v.badge && (
                                    <View style={styles.optimalBadge}>
                                        <Text style={styles.optimalText}>{v.badge}</Text>
                                    </View>
                                )}
                                {v.sub ? <Text style={styles.vitalTileSub}>{v.sub}</Text> : null}
                            </View>
                        ))}
                    </View>

                    {/* Medical Insights */}
                    <Text style={styles.groupLabel}>MEDICAL INSIGHTS</Text>
                    <View style={styles.card}>
                        {insights.map((item, i) => (
                            <View key={i}>
                                <ListItem icon={item.icon} label={item.label} sub={item.sub} />
                                {i < insights.length - 1 && <View style={styles.divider} />}
                            </View>
                        ))}
                    </View>

                    {/* Account Settings */}
                    <Text style={styles.groupLabel}>ACCOUNT SETTINGS</Text>
                    <View style={styles.card}>
                        {settings.map((item, i) => (
                            <View key={i}>
                                <ListItem icon={item.icon} label={item.label} sub={item.sub} />
                                {i < settings.length - 1 && <View style={styles.divider} />}
                            </View>
                        ))}
                    </View>

                    {/* Sign Out */}
                    <TouchableOpacity style={styles.signOutBtn}>
                        <Ionicons name="log-out" size={18} color={COLORS.red} />
                        <Text style={styles.signOutText}>Sign Out</Text>
                    </TouchableOpacity>

                    <Text style={styles.version}>Version 2.4.0 • Auxo Clinical Sanctuary</Text>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: COLORS.background },
    header: {
        flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20, paddingVertical: 14,
        backgroundColor: COLORS.background,
    },
    logo: { fontSize: 22, fontWeight: '800', color: COLORS.blue },
    avatarBtn: {
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: COLORS.blue,
        alignItems: 'center', justifyContent: 'center',
    },

    profileHeader: { alignItems: 'center', paddingVertical: 20 },
    avatarWrap: { position: 'relative', marginBottom: 12 },
    profileAvatar: { width: 90, height: 90, borderRadius: 45, borderWidth: 3, borderColor: COLORS.white },
    editBadge: {
        position: 'absolute', bottom: 0, right: 0,
        width: 26, height: 26, borderRadius: 13,
        backgroundColor: COLORS.blue, alignItems: 'center', justifyContent: 'center',
        borderWidth: 2, borderColor: COLORS.white,
    },
    userName: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary },
    patientId: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },

    section: { paddingHorizontal: 16 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
    syncBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    syncDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.green },
    syncText: { fontSize: 11, fontWeight: '700', color: COLORS.green, letterSpacing: 0.8 },

    vitalsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 20 },
    vitalTile: {
        flex: 1, backgroundColor: COLORS.white, borderRadius: 14,
        padding: 14, marginBottom: 8,
        shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
    },
    vitalTileHeader: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 6 },
    vitalTileLabel: { fontSize: 9, fontWeight: '700', color: COLORS.textSecondary, letterSpacing: 0.8 },
    vitalTileValue: { fontSize: 26, fontWeight: '800', color: COLORS.textPrimary },
    vitalTileUnit: { fontSize: 14, fontWeight: '500', color: COLORS.textSecondary },
    vitalTileSub: { fontSize: 10, color: COLORS.green, marginTop: 4 },
    optimalBadge: {
        alignSelf: 'flex-start', backgroundColor: '#EBF7F0',
        paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, marginTop: 6,
    },
    optimalText: { fontSize: 10, fontWeight: '700', color: '#22c55e' },

    groupLabel: {
        fontSize: 11, fontWeight: '700', color: COLORS.textSecondary,
        letterSpacing: 1.4, marginTop: 16, marginBottom: 8,
    },
    card: {
        backgroundColor: COLORS.white, borderRadius: 16,
        shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
        overflow: 'hidden',
    },
    listItem: {
        flexDirection: 'row', alignItems: 'center',
        padding: 14, gap: 12,
    },
    listIcon: {
        width: 36, height: 36, borderRadius: 10,
        backgroundColor: COLORS.blueLight,
        alignItems: 'center', justifyContent: 'center',
    },
    listLabel: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
    listSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
    divider: { height: 1, backgroundColor: COLORS.border, marginLeft: 62 },

    signOutBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        backgroundColor: COLORS.white, borderRadius: 14,
        padding: 16, marginTop: 20, gap: 10,
        shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
    },
    signOutText: { fontSize: 15, fontWeight: '700', color: COLORS.red },
    version: { textAlign: 'center', fontSize: 11, color: COLORS.textSecondary, marginTop: 16 },
});

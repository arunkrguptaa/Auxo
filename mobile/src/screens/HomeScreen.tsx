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
    blueLight: '#2A5298',
    teal: '#22d3ee',
    cardBg: '#FFFFFF',
    textPrimary: '#0A1B3D',
    textSecondary: '#6B7A99',
    pink: '#FFF0EC',
    pinkText: '#E05A2B',
    green: '#22c55e',
    border: '#E8EDF5',
};

export default function HomeScreen({ navigation }: any) {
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

            <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>

                {/* Hero Card */}
                <View style={styles.heroCard}>
                    <View style={styles.heroContent}>
                        <Text style={styles.heroTitle}>Your clinical sanctuary is ready.</Text>
                        <Text style={styles.heroSubtitle}>
                            Get immediate AI-driven medical insights tailored to your health history and current vitals.
                        </Text>
                        <TouchableOpacity
                            style={styles.talkBtn}
                            onPress={() => navigation.navigate('Consult')}
                        >
                            <Text style={styles.talkBtnText}>Talk to Auxo</Text>
                            <Ionicons name="sparkles" size={16} color={COLORS.white} style={{ marginLeft: 6 }} />
                        </TouchableOpacity>
                    </View>
                    <Image
                        source={require('../../assets/dr_aria.png')}
                        style={styles.heroImage}
                    />
                </View>

                {/* Health Vitals Section */}
                <Text style={styles.sectionLabel}>HEALTH VITALS</Text>

                {/* Apple Watch Card */}
                <View style={styles.vitalCard}>
                    <View style={styles.vitalHeader}>
                        <View style={styles.vitalIconRow}>
                            <Ionicons name="watch" size={14} color={COLORS.textSecondary} />
                            <Text style={styles.vitalLabel}>APPLE WATCH</Text>
                        </View>
                        <View style={styles.connectedBadge}>
                            <View style={styles.connectedDot} />
                            <Text style={styles.connectedText}>CONNECTED</Text>
                        </View>
                    </View>
                    <View style={styles.vitalRow}>
                        <Text style={styles.vitalNumber}>72</Text>
                        <Text style={styles.vitalUnit}>BPM</Text>
                    </View>
                    <Text style={styles.vitalNote}>Resting heart rate is stable</Text>
                </View>

                {/* HR Variability Card */}
                <View style={styles.vitalCard}>
                    <View style={styles.vitalIconRow}>
                        <Ionicons name="bar-chart" size={14} color={COLORS.textSecondary} />
                        <Text style={styles.vitalLabel}>HR VARIABILITY</Text>
                    </View>
                    <View style={styles.vitalRow}>
                        <Text style={styles.vitalNumber}>48</Text>
                        <Text style={styles.vitalUnit}>ms</Text>
                    </View>
                    <View style={styles.progressBar}>
                        <View style={styles.progressFill} />
                    </View>
                    <Text style={styles.vitalNote}>Optimal recovery range</Text>
                </View>

                {/* Morning Insight */}
                <View style={styles.insightCard}>
                    <View style={styles.insightIconWrap}>
                        <Ionicons name="bulb" size={20} color={COLORS.pinkText} />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.insightTitle}>Morning Insight</Text>
                        <Text style={styles.insightText}>
                            Your HRV suggests you're well-rested. It's a great day for high-intensity activity or focused deep work.
                        </Text>
                    </View>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: COLORS.background },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 14,
        backgroundColor: COLORS.background,
    },
    logo: { fontSize: 22, fontWeight: '800', color: COLORS.blue, letterSpacing: 0.5 },
    avatarBtn: {
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: COLORS.blue,
        alignItems: 'center', justifyContent: 'center',
    },
    scroll: { flex: 1, paddingHorizontal: 16 },

    heroCard: {
        backgroundColor: COLORS.blue,
        borderRadius: 20,
        padding: 22,
        marginBottom: 20,
        flexDirection: 'row',
        overflow: 'hidden',
        minHeight: 210,
    },
    heroContent: { flex: 1, paddingRight: 10 },
    heroTitle: { fontSize: 18, fontWeight: '800', color: COLORS.white, marginBottom: 8, lineHeight: 24 },
    heroSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.8)', lineHeight: 19, marginBottom: 18 },
    talkBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.blueLight,
        borderRadius: 30,
        paddingVertical: 10,
        paddingHorizontal: 18,
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.25)',
    },
    talkBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
    heroImage: {
        width: 110,
        height: 140,
        borderRadius: 12,
        resizeMode: 'cover',
        alignSelf: 'flex-end',
    },

    sectionLabel: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.textSecondary,
        letterSpacing: 1.4,
        marginBottom: 10,
        marginTop: 4,
    },

    vitalCard: {
        backgroundColor: COLORS.white,
        borderRadius: 16,
        padding: 18,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    vitalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    vitalIconRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    vitalLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, letterSpacing: 1.2, marginLeft: 4 },
    connectedBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 5,
        backgroundColor: '#EBF7F0', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
    },
    connectedDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.green },
    connectedText: { fontSize: 10, color: COLORS.green, fontWeight: '700' },
    vitalRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginBottom: 4 },
    vitalNumber: { fontSize: 42, fontWeight: '800', color: COLORS.textPrimary },
    vitalUnit: { fontSize: 16, fontWeight: '600', color: COLORS.textSecondary },
    vitalNote: { fontSize: 12, color: COLORS.textSecondary },
    progressBar: {
        height: 4, backgroundColor: '#E8EDF5', borderRadius: 2,
        marginVertical: 8,
    },
    progressFill: { width: '65%', height: 4, backgroundColor: COLORS.blue, borderRadius: 2 },

    insightCard: {
        backgroundColor: COLORS.pink,
        borderRadius: 16,
        padding: 18,
        flexDirection: 'row',
        gap: 14,
        alignItems: 'flex-start',
        marginTop: 4,
    },
    insightIconWrap: {
        width: 38, height: 38, borderRadius: 10,
        backgroundColor: '#FFD9CC',
        alignItems: 'center', justifyContent: 'center',
    },
    insightTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
    insightText: { fontSize: 13, color: '#5C4A3A', lineHeight: 19 },
});

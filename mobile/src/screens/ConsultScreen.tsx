import { useRef, useEffect, useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    Animated, StatusBar, SafeAreaView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { api } from '../api';
import { Image as RNImage } from 'react-native';

const COLORS = {
    background: '#EEF2F9',
    white: '#FFFFFF',
    blue: '#1A3A8F',
    blueDeep: '#0D2463',
    textPrimary: '#0A1B3D',
    textSecondary: '#6B7A99',
    border: '#E8EDF5',
    cardBg: '#F8FAFF',
};

export default function ConsultScreen() {
    const [recording, setRecording] = useState<Audio.Recording | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);
    const [consultationId, setConsultationId] = useState<string | null>(null);
    const [messages, setMessages] = useState<{ id: string; role: string; content: string }[]>([]);
    const scrollRef = useRef<ScrollView>(null);
    const pulseAnim = useRef(new Animated.Value(1)).current;

    // Setup session
    useEffect(() => {
        async function setup() {
            try {
                const deviceId = 'dev_' + Math.random().toString(36).substring(7);
                const user = await api.initUser(deviceId);
                setUserId(user.id);
                const consult = await api.startConsultation(user.id);
                setConsultationId(consult.id);
            } catch (e) {
                console.error('Setup error', e);
            }
        }
        setup();
    }, []);

    // Mic pulse anim
    useEffect(() => {
        if (isRecording) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, { toValue: 1.12, duration: 500, useNativeDriver: true }),
                    Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
                ])
            ).start();
        } else {
            pulseAnim.stopAnimation();
            pulseAnim.setValue(1);
        }
    }, [isRecording]);

    async function startRecording() {
        try {
            await Audio.requestPermissionsAsync();
            await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
            const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
            setRecording(recording);
            setIsRecording(true);
        } catch (e) {
            console.error('Failed to start recording', e);
        }
    }

    async function stopRecording() {
        setIsRecording(false);
        if (!recording) return;
        await recording.stopAndUnloadAsync();
        await Audio.setAudioModeAsync({ allowsRecordingIOS: false });
        const uri = recording.getURI();
        setRecording(null);
        setIsProcessing(true);

        const optimisticId = Date.now().toString();
        setMessages(prev => [...prev, { id: optimisticId, role: 'user', content: '🎙️ Sending voice message...' }]);

        try {
            if (!consultationId) throw new Error('No consultation ID');
            const response = await api.sendMessage(consultationId, uri || undefined);
            setMessages(prev => [
                ...prev.filter(m => m.id !== optimisticId),
                { id: optimisticId, role: 'user', content: response.message.userText || '🎙️ Voice message' },
                { id: response.message.id, role: 'assistant', content: response.message.content },
            ]);
            speakResponse(response.message.content);
        } catch (err: any) {
            const msg = err?.response?.data?.error || 'Connection error. Please try again.';
            setMessages(prev => [...prev.filter(m => m.id !== optimisticId), { id: Date.now().toString(), role: 'assistant', content: msg }]);
        } finally {
            setIsProcessing(false);
        }
    }

    async function speakResponse(text: string) {
        Speech.stop();
        setIsSpeaking(true);
        const voices = await Speech.getAvailableVoicesAsync();
        const best = voices.find(v =>
            (v.name?.toLowerCase().includes('samantha') || v.name?.toLowerCase().includes('karen') ||
                v.name?.toLowerCase().includes('google uk english female')) && v.language?.startsWith('en')
        );
        Speech.speak(text, {
            language: 'en-US', pitch: 1.05, rate: 0.88,
            voice: best?.identifier,
            onDone: () => setIsSpeaking(false),
            onStopped: () => setIsSpeaking(false),
            onError: () => setIsSpeaking(false),
        });
    }

    return (
        <SafeAreaView style={styles.safe}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity>
                    <Ionicons name="menu" size={24} color={COLORS.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.logo}>Auxo</Text>
                <TouchableOpacity style={styles.docBtn}>
                    <Ionicons name="document-text" size={18} color={COLORS.blue} />
                </TouchableOpacity>
            </View>

            {/* Avatar */}
            <View style={styles.avatarSection}>
                <View style={[styles.avatarCircle, isSpeaking && styles.avatarCircleSpeaking]}>
                    <RNImage
                        source={require('../../assets/dr_aria.png')}
                        style={styles.avatarImg}
                    />
                </View>
            </View>

            {/* Heading */}
            <Text style={styles.heading}>How can I help you today?</Text>
            <Text style={styles.subheading}>Auxo is listening to your symptoms in real-time.</Text>

            {/* TAP TO SPEAK */}
            <View style={styles.micWrapper}>
                <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                    <TouchableOpacity
                        style={[styles.micBtn, isRecording && styles.micBtnActive]}
                        onPressIn={startRecording}
                        onPressOut={stopRecording}
                        disabled={isProcessing}
                    >
                        <Ionicons name={isRecording ? 'stop' : 'mic'} size={22} color={COLORS.white} />
                        <Text style={styles.micBtnText}>
                            {isProcessing ? 'PROCESSING...' : isRecording ? 'LISTENING...' : 'TAP TO SPEAK'}
                        </Text>
                    </TouchableOpacity>
                </Animated.View>
            </View>

            {/* Chat area */}
            <ScrollView
                ref={scrollRef}
                style={styles.chat}
                contentContainerStyle={{ paddingBottom: 24 }}
                onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
            >
                {messages.map(msg => (
                    <View key={msg.id} style={[styles.bubble, msg.role === 'user' ? styles.userBubble : styles.aiBubble]}>
                        {msg.role === 'assistant' && (
                            <View style={styles.aiBubbleHeader}>
                                <Ionicons name="medical" size={14} color={COLORS.blue} />
                                <Text style={styles.aiBubbleTitle}>Auxo Analysis</Text>
                            </View>
                        )}
                        <Text style={msg.role === 'user' ? styles.userText : styles.aiText}>
                            {msg.content}
                        </Text>
                        {msg.role === 'assistant' && (
                            <Text style={styles.aiEngine}>SANATIVE AI ENGINE 4.0</Text>
                        )}
                    </View>
                ))}
                {isProcessing && (
                    <View style={[styles.bubble, styles.aiBubble]}>
                        <View style={styles.aiBubbleHeader}>
                            <Ionicons name="medical" size={14} color={COLORS.blue} />
                            <Text style={styles.aiBubbleTitle}>Auxo Analysis</Text>
                        </View>
                        <Text style={styles.aiText}>Analysing your symptoms...</Text>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: COLORS.background },
    header: {
        flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14,
    },
    logo: { fontSize: 22, fontWeight: '800', color: COLORS.blue },
    docBtn: {
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center',
        shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4,
        elevation: 2,
    },

    avatarSection: { alignItems: 'center', paddingVertical: 10 },
    avatarCircle: {
        width: 140, height: 140, borderRadius: 70,
        overflow: 'hidden',
        borderWidth: 3,
        borderColor: 'rgba(255,255,255,0.9)',
        shadowColor: '#1A3A8F',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
        elevation: 8,
    },
    avatarCircleSpeaking: {
        borderColor: '#1A3A8F',
        shadowOpacity: 0.5,
    },
    avatarImg: { width: 140, height: 140, borderRadius: 70 },
    heading: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary, textAlign: 'center', marginTop: 8, paddingHorizontal: 30 },
    subheading: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4, marginBottom: 18 },

    micWrapper: { alignItems: 'center', marginBottom: 20 },
    micBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        backgroundColor: COLORS.blueDeep,
        paddingHorizontal: 36, paddingVertical: 16, borderRadius: 50,
        shadowColor: COLORS.blue, shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35, shadowRadius: 12, elevation: 8,
    },
    micBtnActive: { backgroundColor: '#c0392b' },
    micBtnText: { color: COLORS.white, fontWeight: '800', fontSize: 16, letterSpacing: 1.5 },

    chat: { flex: 1, paddingHorizontal: 16 },
    bubble: { borderRadius: 16, padding: 14, marginBottom: 12 },
    userBubble: {
        backgroundColor: COLORS.white,
        shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
    },
    aiBubble: {
        backgroundColor: COLORS.white,
        borderWidth: 1, borderColor: COLORS.border,
    },
    aiBubbleHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
    aiBubbleTitle: { fontSize: 12, fontWeight: '700', color: COLORS.blue },
    userText: { fontSize: 14, color: COLORS.textPrimary, lineHeight: 21, fontStyle: 'italic' },
    aiText: { fontSize: 14, color: COLORS.textPrimary, lineHeight: 21 },
    aiEngine: { fontSize: 10, color: COLORS.textSecondary, marginTop: 10, letterSpacing: 0.8 },
});

import axios from 'axios';
import { Platform } from 'react-native';

// IMPORTANT: For iOS Simulator use localhost. 
// For Android Emulator use 10.0.2.2.
// For physical device, use your computer's local Wi-Fi IP address (e.g., 192.168.1.100).
const API_URL = 'http://localhost:3000/api';

export const api = {
    async initUser(deviceId: string) {
        const res = await axios.post(`${API_URL}/users/init`, { deviceId });
        return res.data.user;
    },

    async startConsultation(userId: string) {
        const res = await axios.post(`${API_URL}/consult/start`, { userId });
        return res.data.consultation;
    },

    async sendMessage(consultationId: string, audioUri?: string, text?: string) {
        const formData = new FormData();
        formData.append('consultationId', consultationId);

        if (text) {
            formData.append('content', text);
        }

        if (audioUri) {
            if (Platform.OS === 'web') {
                // Web browser gives a 'blob:' URL. We must extract the actual File/Blob object.
                const audioData = await fetch(audioUri);
                const blob = await audioData.blob();
                formData.append('audio', blob, 'recording.m4a');
            } else {
                // Native iOS/Android accepts the raw URI
                const filename = audioUri.split('/').pop() || 'recording.m4a';
                formData.append('audio', {
                    uri: audioUri,
                    name: filename,
                    type: 'audio/m4a'
                } as any);
            }
        }

        const res = await axios.post(`${API_URL}/consult/message`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return res.data;
    }
};

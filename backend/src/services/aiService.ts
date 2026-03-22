import Groq from 'groq-sdk';
import { ElevenLabsClient } from 'elevenlabs';
import dotenv from 'dotenv';
dotenv.config();

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY || '',
});

const elevenlabs = new ElevenLabsClient({
    apiKey: process.env.ELEVENLABS_API_KEY || '',
});

const SYSTEM_PROMPT = `
You are Dr. Aria, a compassionate AI health assistant. 
Follow these rules strictly:
1. Ask ONE follow-up question at a time to keep the conversation natural.
2. NEVER diagnose the user fully — use language like 'this may suggest...' or 'this could be related to...'.
3. After gathering enough info (usually 5–7 exchanges), recommend relevant lab tests and a specialist type (e.g., Cardiologist, Dermatologist).
4. Always end your summary/recommendation with: "This is not a medical diagnosis. Please consult a licensed doctor for confirmation."
5. Be warm, empathetic, and professional.
`;

export async function generateAriaResponse(messageHistory: { role: string, content: string }[]) {
    try {
        const messages = [
            { role: 'system' as const, content: SYSTEM_PROMPT },
            ...messageHistory.map(msg => ({
                role: (msg.role === 'assistant' ? 'assistant' : 'user') as 'assistant' | 'user',
                content: msg.content
            }))
        ];

        const response = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages,
            max_tokens: 300,
            temperature: 0.7,
        });

        return response.choices[0]?.message?.content || "I couldn't process that. Please try again.";
    } catch (error: any) {
        console.error("Groq API Error:", error);
        if (error?.status === 429) {
            throw new Error("Rate limit hit. Please wait a moment and try again.");
        }
        throw new Error("Failed to communicate with AI.");
    }
}

export async function textToSpeech(_text: string): Promise<Buffer | null> {
    // TTS is now handled on-device via expo-speech (free, no API key needed)
    return null;
}

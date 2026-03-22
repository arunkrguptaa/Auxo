import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import { PrismaClient } from '@prisma/client';
import { generateAriaResponse, textToSpeech } from './services/aiService';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const port = process.env.PORT || 3000;

// Configure Multer for saving uploaded lab reports securely
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

app.use(cors());
app.use(express.json());

// ---------------------------------------------------------
// HEALTH CHECK
// ---------------------------------------------------------
app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'Auxo API' });
});

// ---------------------------------------------------------
// USERS - Initialize App
// ---------------------------------------------------------
app.post('/api/users/init', async (req, res) => {
    const { deviceId } = req.body;
    if (!deviceId) return res.status(400).json({ error: 'Device ID required' });

    let user = await prisma.user.findUnique({ where: { deviceId } });
    if (!user) {
        user = await prisma.user.create({ data: { deviceId } });
    }

    res.json({ user });
});

// ---------------------------------------------------------
// CONSULTATIONS
// ---------------------------------------------------------
app.post('/api/consult/start', async (req, res) => {
    const { userId } = req.body;

    // TODO: Check if user has exceeded their 3 free consultations limit here!

    const consultation = await prisma.consultation.create({
        data: { userId },
    });

    res.json({ consultation });
});

// ---------------------------------------------------------
// MESSAGES -> Sending symptoms & Getting AI Response
// ---------------------------------------------------------
app.post('/api/consult/message', upload.single('audio'), async (req, res) => {
    const consultationId = req.body.consultationId;
    let content = req.body.content || "";

    if (req.file) {
        // If an audio file was recorded, we mock transcription for now
        // In a full implementation, we would send req.file.buffer to Gemini 1.5 or Whisper here
        content = "*(Transcribed Audio)*: My head hurts and I have a fever.";
        console.log("Received audio file of size:", req.file.size);
    }

    if (!content && !req.file) return res.status(400).json({ error: "No message content" });

    try {
        // 1. Save user's message
        await prisma.message.create({
            data: {
                consultationId,
                role: 'user',
                content,
            },
        });

        // 2. Fetch consultation history for Claude Context
        const history = await prisma.message.findMany({
            where: { consultationId },
            orderBy: { createdAt: 'asc' },
        });

        // 3. Call Gemini API with the System Prompt & history
        const aiText = await generateAriaResponse(history);

        // 4. Audio is now handled on-device via expo-speech (no server-side TTS needed)
        const audioBase64: string | null = null;

        // 5. Save assistant's message
        const assistantMessage = await prisma.message.create({
            data: {
                consultationId,
                role: 'assistant',
                content: aiText,
            },
        });

        res.json({
            message: assistantMessage,
            audioBase64: audioBase64
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// ---------------------------------------------------------
// START SERVER
// ---------------------------------------------------------
if (process.env.NODE_ENV !== 'production' || process.env.VERCEL !== '1') {
    app.listen(port, () => {
        console.log(`[server]: Auxo API running at http://localhost:${port}`);
    });
}

export default app;

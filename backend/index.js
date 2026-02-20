const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const { HfInference } = require('@huggingface/inference');
const axios = require('axios');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;


process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception thrown:', err);
});

app.use(cors());
app.use(bodyParser.json());


app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});


app.get('/', (req, res) => {
    res.json({ message: "Mahama Healthcare Backend is running!" });
});

const hf = new HfInference(process.env.HF_TOKEN);


app.post('/api/chat', async (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Message is required' });
    }

    try {
        const response = await hf.chatCompletion({
            model: 'meta-llama/Llama-3.2-1B-Instruct',
            messages: [
                { role: 'system', content: 'You are Mahama Healthcare Chatbot, a friendly and professional assistant. Your goal is to help users with their health-related questions. Keep your answers brief, safe, and professional.' },
                { role: 'user', content: message }
            ],
            max_tokens: 250,
        });

        res.json({ reply: response.choices[0].message.content.trim() });
    } catch (error) {
        console.error('Hugging Face Error:', error);
        res.status(500).json({ error: 'Failed to get response from AI' });
    }
});


app.post('/api/send-sms', async (req, res) => {
    const { number, message } = req.body;

    if (!number || !message) {
        return res.status(400).json({ error: 'Number and message are required' });
    }

    try {
        const response = await axios.post(
            'https://api.pindo.io/v1/sms/',
            {
                to: number,
                text: message,
                sender: 'PindoTest',
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.PINDO_TOKEN}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        res.json({ success: true, data: response.data });
    } catch (error) {
        console.error('Pindo Error:', error.response ? error.response.data : error.message);
        res.status(500).json({ error: 'Failed to send SMS' });
    }
});

const server = app.listen(port, () => {
    console.log(`Mahama Healthcare Backend running on http://localhost:${port}`);
    console.log(`API Base URL: http://localhost:${port}/api`);
});

server.on('error', (e) => {
    if (e.code === 'EADDRINUSE') {
        console.error(`Port ${port} is already in use. Please try a different port or kill the process using it.`);
    } else {
        console.error('Server error:', e);
    }
});

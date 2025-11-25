import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { GoogleAuth } from 'google-auth-library';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));

app.post('/api/generate', async (req, res) => {
    try {
        const { project, location, model, serviceAccountJson, prompt, systemInstruction } = req.body;

        if (!serviceAccountJson) {
            return res.status(400).json({ error: 'Service Account JSON is required' });
        }

        let credentials;
        try {
            credentials = JSON.parse(serviceAccountJson);
        } catch (e) {
            return res.status(400).json({ error: 'Invalid Service Account JSON format' });
        }

        const auth = new GoogleAuth({
            credentials,
            scopes: ['https://www.googleapis.com/auth/cloud-platform'],
        });

        const client = await auth.getClient();
        const accessToken = await client.getAccessToken();
        const token = accessToken.token;

        if (!token) {
            throw new Error('Failed to generate access token');
        }

        // Construct Vertex AI Endpoint
        // https://{LOCATION}-aiplatform.googleapis.com/v1/projects/{PROJECT}/locations/{LOCATION}/publishers/google/models/{MODEL}:streamGenerateContent
        const endpoint = `https://${location}-aiplatform.googleapis.com/v1/projects/${project}/locations/${location}/publishers/google/models/${model}:generateContent`;

        const requestBody = {
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
                temperature: 0.7,
            }
        };

        if (systemInstruction) {
            requestBody.systemInstruction = { parts: [{ text: systemInstruction }] };
        }

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Vertex AI API Error: ${response.status} ${response.statusText} - ${errorText}`);
        }

        const data = await response.json();
        res.json(data);

    } catch (error) {
        console.error('Error in /api/generate:', error);
        res.status(500).json({ error: error.message });
    }
});

// Helper to get Auth Client
async function getAuthClient(serviceAccountJson) {
    if (!serviceAccountJson) throw new Error('Service Account JSON is required');
    let credentials;
    try {
        credentials = JSON.parse(serviceAccountJson);
    } catch (e) {
        throw new Error('Invalid Service Account JSON format');
    }
    const auth = new GoogleAuth({
        credentials,
        scopes: ['https://www.googleapis.com/auth/cloud-platform'],
    });
    const client = await auth.getClient();
    const accessToken = await client.getAccessToken();
    return accessToken.token;
}

app.post('/api/vertex/locations', async (req, res) => {
    try {
        const { project, serviceAccountJson } = req.body;
        const token = await getAuthClient(serviceAccountJson);

        // List locations
        const response = await fetch(`https://aiplatform.googleapis.com/v1/projects/${project}/locations`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) {
            const text = await response.text();
            throw new Error(`Failed to list locations: ${text}`);
        }

        const data = await response.json();
        res.json(data);
    } catch (error) {
        console.error('Error listing locations:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/vertex/models', async (req, res) => {
    try {
        // Note: Vertex AI does not provide a REST API to list publisher models dynamically.
        // We return a curated list based on the official documentation:
        // https://cloud.google.com/vertex-ai/generative-ai/docs/learn/locations

        // All Gemini models available across regions
        const allModels = [
            { name: 'gemini-2.5-flash', displayName: 'Gemini 2.5 Flash' },
            { name: 'gemini-2.5-flash-lite', displayName: 'Gemini 2.5 Flash-Lite' },
            { name: 'gemini-2.5-flash-image', displayName: 'Gemini 2.5 Flash Image' },
            { name: 'gemini-2.5-pro', displayName: 'Gemini 2.5 Pro' },
            { name: 'gemini-2.0-flash', displayName: 'Gemini 2.0 Flash' },
            { name: 'gemini-2.0-flash-exp', displayName: 'Gemini 2.0 Flash (Experimental)' },
            { name: 'gemini-1.5-pro', displayName: 'Gemini 1.5 Pro' },
            { name: 'gemini-1.5-pro-002', displayName: 'Gemini 1.5 Pro (002)' },
            { name: 'gemini-1.5-flash', displayName: 'Gemini 1.5 Flash' },
            { name: 'gemini-1.5-flash-002', displayName: 'Gemini 1.5 Flash (002)' },
            { name: 'gemini-1.0-pro', displayName: 'Gemini 1.0 Pro' },
            { name: 'gemini-1.0-pro-002', displayName: 'Gemini 1.0 Pro (002)' },
        ];

        res.json({ models: allModels });

    } catch (error) {
        console.error('Error listing models:', error);
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});

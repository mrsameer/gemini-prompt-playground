import { useState, useCallback } from 'react';

export const useGemini = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);
  const [usageMetadata, setUsageMetadata] = useState(null);

  const generateContent = useCallback(async ({ authMode, apiKey, project, location, model, serviceAccountJson, prompt, systemInstruction }) => {
    setLoading(true);
    setError(null);
    setResponse(null);
    setUsageMetadata(null);

    try {
      let data;

      if (authMode === 'vertex') {
        // Call local backend proxy
        const res = await fetch('http://localhost:3001/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            project,
            location,
            model,
            serviceAccountJson,
            prompt,
            systemInstruction
          }),
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || 'Failed to fetch from backend');
        }
        data = await res.json();

      } else {
        // Direct AI Studio API call
        const baseUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

        const body = {
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
          }
        };

        if (systemInstruction) {
          body.systemInstruction = { parts: [{ text: systemInstruction }] };
        }

        const res = await fetch(`${baseUrl}?key=${apiKey}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error?.message || 'Failed to fetch response');
        }
        data = await res.json();
      }

      // Extract text
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response text found.';
      setResponse(text);

      // Extract usage metadata
      if (data.usageMetadata) {
        setUsageMetadata(data.usageMetadata);
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    generateContent,
    loading,
    error,
    response,
    usageMetadata,
  };
};

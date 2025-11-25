import React, { useState, useEffect } from 'react';
import { Settings, MapPin, Key, Cpu, FileText, RefreshCw, AlertCircle } from 'lucide-react';

const ConfigPanel = ({ config, setConfig, isOpen, toggleOpen }) => {
    const [availableModels, setAvailableModels] = useState([]);
    const [availableLocations, setAvailableLocations] = useState([]);
    const [loadingData, setLoadingData] = useState(false);
    const [fetchError, setFetchError] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setConfig(prev => ({ ...prev, [name]: value }));
    };

    // Effect to fetch data based on auth mode
    useEffect(() => {
        const fetchData = async () => {
            setLoadingData(true);
            setFetchError(null);
            setAvailableModels([]);
            // Reset locations only if switching modes, otherwise keep them to avoid flicker if just refreshing models
            // But for simplicity, let's reset.

            try {
                if (config.authMode === 'apiKey' && config.apiKey) {
                    // Fetch AI Studio Models
                    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${config.apiKey}`);
                    if (!res.ok) throw new Error('Failed to fetch models');
                    const data = await res.json();
                    // Filter for generateContent supported models
                    const models = (data.models || [])
                        .filter(m => m.supportedGenerationMethods?.includes('generateContent'))
                        .map(m => m.name.replace('models/', ''));
                    setAvailableModels(models);
                    setAvailableLocations(['global']); // AI Studio is effectively global

                } else if (config.authMode === 'vertex' && config.project && config.serviceAccountJson) {
                    // 1. Fetch Locations
                    const locRes = await fetch('http://localhost:3001/api/vertex/locations', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            project: config.project,
                            serviceAccountJson: config.serviceAccountJson
                        })
                    });

                    if (!locRes.ok) {
                        // If locations fail, maybe project/auth is wrong.
                        // Don't throw immediately, maybe user is still typing.
                        // But if we have valid-looking inputs, we should try.
                        // Let's just log for now or show error if it was an explicit action.
                        // For auto-fetch, maybe be lenient.
                        // But we need locations to fetch models.
                        throw new Error('Failed to fetch locations. Check Project ID & JSON.');
                    }

                    const locData = await locRes.json();
                    const locations = (locData.locations || []).map(l => l.locationId);
                    setAvailableLocations(locations);

                    // 2. Fetch Models (if location is selected)
                    if (config.location && locations.includes(config.location)) {
                        const modRes = await fetch('http://localhost:3001/api/vertex/models', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                project: config.project,
                                location: config.location,
                                serviceAccountJson: config.serviceAccountJson
                            })
                        });

                        if (modRes.ok) {
                            const modData = await modRes.json();
                            const models = (modData.models || []).map(m => m.name.split('/').pop()); // get last part
                            setAvailableModels(models);
                        }
                    }
                }
            } catch (err) {
                console.error("Fetch error:", err);
                let msg = err.message;
                if (msg === 'Failed to fetch') {
                    msg = "Cannot connect to backend. Run 'npm run dev:all' to start the server.";
                }
                setFetchError(msg);
            } finally {
                setLoadingData(false);
            }
        };

        // Debounce fetching to avoid spamming while typing
        const timeoutId = setTimeout(() => {
            if (
                (config.authMode === 'apiKey' && config.apiKey.length > 10) ||
                (config.authMode === 'vertex' && config.project.length > 3 && config.serviceAccountJson.length > 20)
            ) {
                fetchData();
            }
        }, 800);

        return () => clearTimeout(timeoutId);
    }, [config.authMode, config.apiKey, config.project, config.serviceAccountJson, config.location]);


    return (
        <>
            {/* Toggle Button for Mobile/Collapsed State */}
            <button
                onClick={toggleOpen}
                className={`fixed top-4 left-4 z-50 p-3 rounded-full glass-panel text-white hover:bg-white/10 transition-all ${isOpen ? 'translate-x-80' : 'translate-x-0'}`}
            >
                <Settings size={24} />
            </button>

            {/* Sidebar Panel */}
            <div className={`fixed top-0 left-0 h-full w-96 glass-panel border-r border-white/10 z-40 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} p-6 overflow-y-auto`}>
                <h2 className="text-2xl font-bold mb-8 flex items-center gap-2 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
                    <Settings className="text-purple-400" /> Configuration
                </h2>

                <div className="space-y-6">
                    {/* Auth Mode Toggle */}
                    <div className="bg-slate-900/50 p-1 rounded-lg flex text-sm">
                        <button
                            className={`flex-1 py-2 rounded-md transition-all ${config.authMode === 'apiKey' ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                            onClick={() => setConfig(prev => ({ ...prev, authMode: 'apiKey' }))}
                        >
                            AI Studio
                        </button>
                        <button
                            className={`flex-1 py-2 rounded-md transition-all ${config.authMode === 'vertex' ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                            onClick={() => setConfig(prev => ({ ...prev, authMode: 'vertex' }))}
                        >
                            Vertex AI
                        </button>
                    </div>

                    {/* AI Studio API Key */}
                    {config.authMode === 'apiKey' && (
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
                                <Key size={16} /> API Key
                            </label>
                            <input
                                type="password"
                                name="apiKey"
                                value={config.apiKey}
                                onChange={handleChange}
                                placeholder="Enter your Gemini API Key"
                                className="w-full bg-slate-900/50 border border-slate-700 focus:border-purple-500 rounded-lg p-2.5 text-sm"
                            />
                        </div>
                    )}

                    {/* Vertex AI Config */}
                    {config.authMode === 'vertex' && (
                        <>
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
                                    <FileText size={16} /> Project ID
                                </label>
                                <input
                                    type="text"
                                    name="project"
                                    value={config.project || ''}
                                    onChange={handleChange}
                                    placeholder="GCP Project ID"
                                    className="w-full bg-slate-900/50 border border-slate-700 focus:border-purple-500 rounded-lg p-2.5 text-sm"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
                                    <Key size={16} /> Service Account JSON
                                </label>
                                <textarea
                                    name="serviceAccountJson"
                                    value={config.serviceAccountJson || ''}
                                    onChange={handleChange}
                                    placeholder='Paste content of service-account.json'
                                    rows={6}
                                    className="w-full bg-slate-900/50 border border-slate-700 focus:border-purple-500 rounded-lg p-2.5 text-sm font-mono text-xs resize-y"
                                />
                            </div>
                        </>
                    )}

                    {/* Fetch Status */}
                    {loadingData && (
                        <div className="text-xs text-blue-400 flex items-center gap-1 animate-pulse">
                            <RefreshCw size={12} className="animate-spin" /> Fetching models & locations...
                        </div>
                    )}
                    {fetchError && (
                        <div className="text-xs text-red-400 flex items-center gap-1">
                            <AlertCircle size={12} /> {fetchError}
                        </div>
                    )}

                    {/* Location Selection */}
                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
                            <MapPin size={16} /> Location
                        </label>
                        <select
                            name="location"
                            value={config.location}
                            onChange={handleChange}
                            className="w-full bg-slate-900/50 border border-slate-700 focus:border-purple-500 rounded-lg p-2.5 text-sm"
                            disabled={loadingData}
                        >
                            {availableLocations.length > 0 ? (
                                availableLocations.map(loc => (
                                    <option key={loc} value={loc}>{loc}</option>
                                ))
                            ) : (
                                <option value="global">Global (Default)</option>
                            )}
                        </select>
                    </div>

                    {/* Model Selection */}
                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
                            <Cpu size={16} /> Model
                        </label>
                        <select
                            name="model"
                            value={config.model}
                            onChange={handleChange}
                            className="w-full bg-slate-900/50 border border-slate-700 focus:border-purple-500 rounded-lg p-2.5 text-sm"
                            disabled={loadingData}
                        >
                            {availableModels.length > 0 ? (
                                availableModels.map(model => (
                                    <option key={model} value={model}>{model}</option>
                                ))
                            ) : (
                                <>
                                    <option value="gemini-1.5-pro">Gemini 1.5 Pro (Default)</option>
                                    <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
                                </>
                            )}
                        </select>
                    </div>

                    {/* System Instructions */}
                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
                            <FileText size={16} /> System Instructions
                        </label>
                        <textarea
                            name="systemInstruction"
                            value={config.systemInstruction}
                            onChange={handleChange}
                            placeholder="You are a helpful AI assistant..."
                            rows={4}
                            className="w-full bg-slate-900/50 border border-slate-700 focus:border-purple-500 rounded-lg p-2.5 text-sm resize-none"
                        />
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-white/10 text-xs text-gray-400 text-center">
                    <p>Gemini Prompt Playground</p>
                    <p className="mt-1 opacity-50">Built with React & Vite</p>
                </div>
            </div>
        </>
    );
};

export default ConfigPanel;

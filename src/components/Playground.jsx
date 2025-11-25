import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, Sparkles, Loader2, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import TokenVisualizer from './TokenVisualizer';

const Playground = ({ config, gemini }) => {
    const [prompt, setPrompt] = useState('');
    const [copied, setCopied] = useState(false);
    const textareaRef = useRef(null);

    const { generateContent, loading, error, response, usageMetadata } = gemini;

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
        }
    }, [prompt]);

    const handleSubmit = async () => {
        if (!prompt.trim()) return;
        // Check for required auth fields based on auth mode
        if (config.authMode === 'apiKey' && !config.apiKey) return;
        if (config.authMode === 'vertex' && (!config.project || !config.serviceAccountJson)) return;
        await generateContent({ ...config, prompt });
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    const copyResponse = () => {
        if (response) {
            navigator.clipboard.writeText(response);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="max-w-4xl mx-auto w-full">
            {/* Header Area */}
            <div className="mb-8 text-center">
                <h1 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-500 to-cyan-500 mb-4 drop-shadow-lg">
                    Gemini Playground
                </h1>
                <p className="text-gray-400 text-lg">
                    Experience the power of <span className="text-white font-semibold">{config.model}</span>
                </p>
            </div>

            {/* Main Interaction Area */}
            <div className="space-y-6">

                {/* Prompt Input */}
                <div className="glass-panel p-4 relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    <textarea
                        ref={textareaRef}
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Enter your prompt here... (Shift+Enter for new line)"
                        className="w-full bg-transparent border-none focus:ring-0 text-lg resize-none min-h-[120px] placeholder-gray-500"
                        disabled={loading}
                    />
                    <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/5">
                        <div className="text-xs text-gray-500">
                            {prompt.length} characters
                        </div>
                        <button
                            onClick={handleSubmit}
                            disabled={
                                loading ||
                                !prompt.trim() ||
                                (config.authMode === 'apiKey' && !config.apiKey) ||
                                (config.authMode === 'vertex' && (!config.project || !config.serviceAccountJson))
                            }
                            className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="animate-spin" size={18} /> Generating...
                                </>
                            ) : (
                                <>
                                    <Sparkles size={18} /> Generate
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Error Message */}
                <AnimatePresence>
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="bg-red-500/20 border border-red-500/50 text-red-200 p-4 rounded-xl"
                        >
                            <strong>Error:</strong> {error}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Response Display */}
                <AnimatePresence>
                    {response && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="glass-panel p-6 md:p-8 relative"
                        >
                            <div className="flex justify-between items-start mb-4 border-b border-white/10 pb-4">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)]" />
                                    <span className="font-semibold text-gray-300">Gemini Response</span>
                                </div>
                                <button
                                    onClick={copyResponse}
                                    className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white"
                                    title="Copy to clipboard"
                                >
                                    {copied ? <Check size={18} className="text-green-400" /> : <Copy size={18} />}
                                </button>
                            </div>

                            <div className="markdown-content text-gray-200">
                                <ReactMarkdown>{response}</ReactMarkdown>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Token Visualization */}
                <TokenVisualizer usageMetadata={usageMetadata} />

            </div>
        </div>
    );
};

export default Playground;

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Database, ArrowUpCircle, ArrowDownCircle, Zap, ChevronDown, ChevronUp, Info } from 'lucide-react';

const TokenVisualizer = ({ usageMetadata }) => {
    const [showDetails, setShowDetails] = useState(true);

    if (!usageMetadata) return null;

    const { promptTokenCount = 0, candidatesTokenCount = 0, totalTokenCount = 0 } = usageMetadata;
    // Note: cachedContentTokenCount might not be present in all responses, handle gracefully
    const cachedTokenCount = usageMetadata.cachedContentTokenCount || 0;

    // Calculate percentages for visual bars (capped at 100% relative to total for simple viz)
    const promptPercent = (promptTokenCount / totalTokenCount) * 100;
    const outputPercent = (candidatesTokenCount / totalTokenCount) * 100;

    // For cached tokens, we want to show them distinctly.
    // If cached tokens exist, they are usually part of the prompt tokens in terms of cost/logic,
    // but let's visualize them as a "saved" portion or a glowing distinct bar.

    // Extract all metadata fields for detailed view
    const allMetadataFields = Object.entries(usageMetadata).filter(
        ([key]) => !['promptTokenCount', 'candidatesTokenCount', 'totalTokenCount', 'cachedContentTokenCount'].includes(key)
    );

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel p-6 mt-6 relative overflow-hidden"
        >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-500 opacity-50" />

            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Zap className="text-yellow-400" size={20} /> Token Usage
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Input Tokens */}
                <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400 flex items-center gap-1"><ArrowUpCircle size={14} /> Input</span>
                        <span className="text-lg font-bold text-blue-400">{promptTokenCount}</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${promptPercent}%` }}
                            className="h-full bg-blue-500"
                        />
                    </div>
                </div>

                {/* Output Tokens */}
                <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400 flex items-center gap-1"><ArrowDownCircle size={14} /> Output</span>
                        <span className="text-lg font-bold text-green-400">{candidatesTokenCount}</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${outputPercent}%` }}
                            className="h-full bg-green-500"
                        />
                    </div>
                </div>

                {/* Cached Tokens - The Star of the Show */}
                <div className={`bg-slate-800/50 rounded-lg p-3 border ${cachedTokenCount > 0 ? 'border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.2)]' : 'border-slate-700/50'}`}>
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400 flex items-center gap-1"><Database size={14} /> Cached</span>
                        <span className={`text-lg font-bold ${cachedTokenCount > 0 ? 'text-purple-400 drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]' : 'text-gray-500'}`}>
                            {cachedTokenCount}
                        </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: cachedTokenCount > 0 ? '100%' : '0%' }}
                            className={`h-full ${cachedTokenCount > 0 ? 'bg-purple-500' : 'bg-gray-600'}`}
                        />
                    </div>
                </div>

                {/* Total Tokens */}
                <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Total</span>
                        <span className="text-lg font-bold text-white">{totalTokenCount}</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full bg-white/20" style={{ width: '100%' }} />
                    </div>
                </div>
            </div>

            {/* Detailed Metadata Section */}
            <div className="mt-6 border-t border-white/10 pt-4">
                <button
                    onClick={() => setShowDetails(!showDetails)}
                    className="flex items-center gap-2 text-sm font-medium text-gray-300 hover:text-white transition-colors mb-3 w-full justify-between"
                >
                    <span className="flex items-center gap-2">
                        <Info size={16} /> Detailed Usage Metadata
                    </span>
                    {showDetails ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>

                {showDetails && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-2"
                    >
                        {/* Main fields with special highlighting */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                            <div className="bg-blue-500/10 rounded p-2 border border-blue-500/30">
                                <div className="text-xs text-gray-400 mb-1">Prompt Tokens</div>
                                <div className="text-sm font-mono font-bold text-blue-400">{promptTokenCount}</div>
                            </div>
                            <div className="bg-green-500/10 rounded p-2 border border-green-500/30">
                                <div className="text-xs text-gray-400 mb-1">Output Tokens</div>
                                <div className="text-sm font-mono font-bold text-green-400">{candidatesTokenCount}</div>
                            </div>
                            <div className={`${cachedTokenCount > 0 ? 'bg-purple-500/20 border-purple-500/50 shadow-[0_0_10px_rgba(168,85,247,0.2)]' : 'bg-gray-500/10 border-gray-500/30'} rounded p-2 border`}>
                                <div className="text-xs text-gray-400 mb-1">Cached Tokens</div>
                                <div className={`text-sm font-mono font-bold ${cachedTokenCount > 0 ? 'text-purple-400' : 'text-gray-500'}`}>
                                    {cachedTokenCount}
                                    {cachedTokenCount === 0 && <span className="text-xs ml-1 text-red-400">(No Cache Hit!)</span>}
                                </div>
                            </div>
                            <div className="bg-slate-500/10 rounded p-2 border border-slate-500/30">
                                <div className="text-xs text-gray-400 mb-1">Total Tokens</div>
                                <div className="text-sm font-mono font-bold text-white">{totalTokenCount}</div>
                            </div>
                        </div>

                        {/* All other metadata fields */}
                        {allMetadataFields.length > 0 && (
                            <div className="bg-slate-800/30 rounded-lg p-3 border border-slate-700/50">
                                <div className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">Additional Metadata</div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    {allMetadataFields.map(([key, value]) => (
                                        <div key={key} className="flex justify-between items-center text-xs bg-slate-900/50 rounded px-2 py-1">
                                            <span className="text-gray-400 font-mono">{key}:</span>
                                            <span className="text-gray-200 font-mono font-semibold">
                                                {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Raw JSON dump for debugging */}
                        <details className="mt-3">
                            <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-300 transition-colors">
                                View Raw JSON
                            </summary>
                            <pre className="mt-2 text-xs bg-slate-900 rounded p-3 overflow-x-auto border border-slate-700">
                                <code className="text-gray-300">{JSON.stringify(usageMetadata, null, 2)}</code>
                            </pre>
                        </details>
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
};

export default TokenVisualizer;

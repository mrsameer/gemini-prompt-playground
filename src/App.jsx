import React, { useState } from 'react';
import ConfigPanel from './components/ConfigPanel';
import Playground from './components/Playground';
import { useGemini } from './hooks/useGemini';
import { Menu } from 'lucide-react';

function App() {
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [config, setConfig] = useState({
    authMode: 'apiKey', // 'apiKey' or 'vertex'
    apiKey: '',
    project: '',
    serviceAccountJson: '',
    model: 'gemini-1.5-flash',
    location: 'us-central1',
    systemInstruction: '',
  });

  const gemini = useGemini();

  return (
    <div className="min-h-screen text-white relative overflow-x-hidden">

      {/* Mobile Menu Toggle (when sidebar is closed) */}
      {!isConfigOpen && (
        <button
          onClick={() => setIsConfigOpen(true)}
          className="fixed top-4 left-4 z-30 p-3 rounded-full glass-panel text-white hover:bg-white/10 transition-all md:hidden"
        >
          <Menu size={24} />
        </button>
      )}

      <ConfigPanel
        config={config}
        setConfig={setConfig}
        isOpen={isConfigOpen}
        toggleOpen={() => setIsConfigOpen(!isConfigOpen)}
      />

      <main
        className={`transition-all duration-300 min-h-screen p-4 md:p-8 ${isConfigOpen ? 'md:ml-80' : 'mx-auto max-w-5xl'}`}
      >
        <Playground config={config} gemini={gemini} />
      </main>

      {/* Background Overlay for mobile when sidebar is open */}
      {isConfigOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setIsConfigOpen(false)}
        />
      )}
    </div>
  );
}

export default App;

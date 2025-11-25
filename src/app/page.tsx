'use client';

import { useState } from 'react';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [stack, setStack] = useState('');
  const [state, setState] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userPrompt: prompt,
          context: {
            stack,
            knownState: state,
          },
        }),
      });
      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <header className="mb-12 text-center">
          <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600 mb-4">
            Prompt Agent
          </h1>
          <p className="text-gray-400 text-lg">
            Enhance your coding prompts with external knowledge from Firecrawl & Upstash.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="bg-gray-800/50 backdrop-blur-lg p-6 rounded-2xl border border-gray-700 shadow-xl">
            <h2 className="text-2xl font-semibold mb-6 text-blue-300">Input</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Your Prompt
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full h-32 bg-gray-900/50 border border-gray-600 rounded-xl p-4 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                  placeholder="e.g., Build a login form..."
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Tech Stack
                  </label>
                  <input
                    type="text"
                    value={stack}
                    onChange={(e) => setStack(e.target.value)}
                    className="w-full bg-gray-900/50 border border-gray-600 rounded-xl p-3 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    placeholder="e.g., Next.js, React"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Current State
                  </label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full bg-gray-900/50 border border-gray-600 rounded-xl p-3 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    placeholder="e.g., Initial setup"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-bold text-lg hover:opacity-90 transition-opacity disabled:opacity-50 shadow-lg shadow-purple-900/20"
              >
                {loading ? 'Enhancing...' : 'Enhance Prompt'}
              </button>
            </form>
          </div>

          {/* Output Section */}
          <div className="bg-gray-800/50 backdrop-blur-lg p-6 rounded-2xl border border-gray-700 shadow-xl flex flex-col h-full">
            <h2 className="text-2xl font-semibold mb-6 text-purple-300">Result</h2>
            <div className="flex-1 bg-gray-900/50 rounded-xl p-4 overflow-auto border border-gray-600 custom-scrollbar">
              {result ? (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">
                      Explanation
                    </h3>
                    <p className="text-gray-300 text-sm italic border-l-2 border-blue-500 pl-3">
                      {result.explanation}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">
                      Enhanced Prompt
                    </h3>
                    <pre className="whitespace-pre-wrap text-sm text-gray-200 font-mono bg-black/30 p-4 rounded-lg">
                      {result.enhancedPrompt}
                    </pre>
                  </div>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-500 italic">
                  {loading ? 'Processing...' : 'Result will appear here'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

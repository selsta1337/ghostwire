'use client';

import React, { useState } from 'react';

function MuseAiApp() {
  const [activeTab, setActiveTab] = useState<'create' | 'tracks' | 'analytics' | 'settings'>('create');
  const [prompt, setPrompt] = useState('');
  const [genre, setGenre] = useState('Cinematic Electronic');
  const [mood, setMood] = useState('Inspiring & Epic');
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const [tracks, setTracks] = useState([
    { id: '1', title: 'Cybernetic Horizon', genre: 'Synthwave', duration: '2:45', plays: '14.2K', status: 'Mastered' },
    { id: '2', title: 'Neural Symphony No. 9', genre: 'Orchestral AI', duration: '3:12', plays: '8.9K', status: 'Mastered' },
    { id: '3', title: 'Deep Focus Flow', genre: 'Ambient Lo-Fi', duration: '4:00', plays: '32.1K', status: 'Publishing' },
  ]);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setAudioUrl(null);
    try {
      const res = await fetch('https://ghostwire1.onrender.com/muse/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, genre, mood })
      });
      const data = await res.json() as { audio_url?: string; title?: string };
      if (data.audio_url) {
        setAudioUrl(data.audio_url);
        setTracks(prev => [{
          id: String(Date.now()),
          title: prompt.slice(0, 25),
          genre: genre,
          duration: '3:00',
          plays: '1',
          status: 'Generated'
        }, ...prev]);
      }
    } catch {
      // fallback mock audio generation
      setTimeout(() => {
        setAudioUrl('https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg');
        setTracks(prev => [{
          id: String(Date.now()),
          title: prompt.slice(0, 25) || 'Generated Track',
          genre: genre,
          duration: '2:50',
          plays: '0',
          status: 'Ready'
        }, ...prev]);
      }, 1500);
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0B0E] text-slate-100 font-sans flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-[#0E1017] border-r border-white/10 p-6 flex flex-col justify-between">
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center font-bold text-lg shadow-lg shadow-cyan-500/20">
              🎵
            </div>
            <div>
              <div className="font-extrabold tracking-wider text-white text-lg">MUSE.AI</div>
              <div className="text-[10px] font-mono text-cyan-400 tracking-widest uppercase">Generative Studio</div>
            </div>
          </div>

          <nav className="space-y-2">
            {[
              { id: 'create', label: 'AI Studio', icon: '✨' },
              { id: 'tracks', label: 'My Library', icon: '🎧' },
              { id: 'analytics', label: 'Analytics', icon: '📊' },
              { id: 'settings', label: 'Settings', icon: '⚙️' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                  activeTab === tab.id
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="pt-6 border-t border-white/10 text-xs text-slate-500 space-y-1">
          <div className="font-mono text-cyan-300">GPU Cluster: Online</div>
          <div>Credits: 480 / 500 FLOPs</div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-20 border-b border-white/10 bg-[#0E1017]/80 backdrop-blur-md px-8 flex items-center justify-between">
          <h1 className="text-xl font-bold text-white capitalize">{activeTab === 'create' ? 'AI Music Generation Studio' : activeTab}</h1>
          <div className="flex items-center gap-4">
            <div className="px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
              Pro Tier • Unlimited Stems
            </div>
          </div>
        </header>

        <div className="p-8 flex-1 overflow-y-auto space-y-8">
          {activeTab === 'create' && (
            <div className="max-w-4xl mx-auto space-y-8">
              <div className="rounded-3xl bg-gradient-to-r from-cyan-950/40 via-indigo-950/40 to-slate-900 border border-white/10 p-8 shadow-2xl space-y-6">
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-white">Compose with Neural Audio</h2>
                  <p className="text-sm text-slate-400">Describe your desired soundscape, genre, instruments, and emotional tone.</p>
                </div>

                <form onSubmit={handleGenerate} className="space-y-6">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-2">Prompt / Lyrics Description</label>
                    <textarea
                      rows={3}
                      value={prompt}
                      onChange={e => setPrompt(e.target.value)}
                      placeholder="An epic cinematic orchestral track with soaring synth leads, heavy bass drops, and inspiring ambient pads..."
                      className="w-full rounded-2xl bg-slate-950/90 border border-white/10 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/20 focus:outline-none p-4 text-sm text-white placeholder-slate-600 transition-all resize-none"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-2">Genre / Style</label>
                      <select
                        value={genre}
                        onChange={e => setGenre(e.target.value)}
                        className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500"
                      >
                        <option>Cinematic Electronic</option>
                        <option>Synthwave 84</option>
                        <option>Lo-Fi Ambient</option>
                        <option>Orchestral Epic</option>
                        <option>Cyberpunk Industrial</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-2">Mood / Vibe</label>
                      <select
                        value={mood}
                        onChange={e => setMood(e.target.value)}
                        className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500"
                      >
                        <option>Inspiring & Epic</option>
                        <option>Dark & Gritty</option>
                        <option>Calm & Meditative</option>
                        <option>Energetic & Upbeat</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isGenerating}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 disabled:opacity-50 text-white font-bold text-base shadow-xl shadow-cyan-500/25 transition-all flex items-center justify-center gap-2"
                  >
                    {isGenerating ? (
                      <>
                        <span className="animate-spin">✨</span>
                        <span>Synthesizing Audio Stems...</span>
                      </>
                    ) : (
                      <>
                        <span>✨ Generate AI Track</span>
                      </>
                    )}
                  </button>
                </form>

                {audioUrl && (
                  <div className="p-6 rounded-2xl bg-slate-950 border border-cyan-500/30 space-y-4 animate-fade-in">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">Generated Master Ready</span>
                      <span className="text-xs text-slate-400 font-mono">320kbps WAV / MP3</span>
                    </div>
                    <audio controls src={audioUrl} className="w-full" />
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'tracks' && (
            <div className="max-w-4xl mx-auto space-y-4">
              <h2 className="text-xl font-bold text-white mb-4">Your Generated Library</h2>
              <div className="space-y-3">
                {tracks.map(t => (
                  <div key={t.id} className="p-5 rounded-2xl bg-[#0E1017] border border-white/10 flex items-center justify-between gap-4 hover:border-cyan-500/40 transition">
                    <div className="space-y-1">
                      <h3 className="font-bold text-white text-sm">{t.title}</h3>
                      <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
                        <span className="text-cyan-400">{t.genre}</span>
                        <span>•</span>
                        <span>{t.duration}</span>
                        <span>•</span>
                        <span>{t.plays} plays</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 text-xs font-semibold border border-cyan-500/20">
                        {t.status}
                      </span>
                      <button
                        onClick={() => alert('Playing ' + t.title)}
                        className="p-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 transition"
                      >
                        ▶
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab !== 'create' && activeTab !== 'tracks' && (
            <div className="max-w-4xl mx-auto text-center py-20 space-y-4">
              <div className="text-4xl">📊</div>
              <h2 className="text-xl font-bold text-white">Analytics & Settings</h2>
              <p className="text-sm text-slate-400">All neural models and streaming royalties are fully synchronized with your Ghostwire vault.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default MuseAiApp;

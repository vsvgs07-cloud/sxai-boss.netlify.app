
import React, { useState, useEffect } from 'react';
import ChatInterface from './components/ChatInterface.tsx';
import VoiceCallOverlay from './components/VoiceCallOverlay.tsx';
import { ViewMode, Message, Role } from './types.ts';
import { 
  Phone, 
  MessageSquare, 
  Download, 
  Settings, 
  X, 
  Smartphone,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Loader2,
  Globe,
  Github,
  Check,
  ArrowRight,
  ShieldCheck,
  Zap,
  Rocket
} from 'lucide-react';
import JSZip from 'jszip';

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('chat');
  const [isZipping, setIsZipping] = useState(false);
  const [showSystemOverlay, setShowSystemOverlay] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isInIframe, setIsInIframe] = useState(false);
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: Role.ASSISTANT,
      text: 'বস, ওই সবুজ "Create repository" বাটনে ক্লিক করুন। এরপর ফাইলগুলো আপলোড করলেই আপনি অ্যাপটি ফোনে নামাতে পারবেন!',
      timestamp: new Date(),
    }
  ]);

  useEffect(() => {
    setIsInIframe(window.self !== window.top);
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsInstalled(true);
    }
  }, []);

  const downloadProjectAsZip = async () => {
    setIsZipping(true);
    try {
      const zip = new JSZip();
      
      const files = [
        'index.html', 'index.tsx', 'App.tsx', 'types.ts', 
        'metadata.json', 'manifest.json', 'sw.js',
        'components/ChatInterface.tsx', 'components/VoiceCallOverlay.tsx'
      ];
      
      for (const filePath of files) {
        try {
          const response = await fetch(`./${filePath}`);
          if (response.ok) {
            const content = await response.text();
            zip.file(filePath, content);
          }
        } catch (e) { console.error(e); }
      }

      const viteConfig = `
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false
  },
  server: {
    port: 3000
  }
});`;
      zip.file("vite.config.ts", viteConfig);

      const packageJson = {
        "name": "sxai-boss",
        "version": "5.0.0",
        "type": "module",
        "scripts": { "dev": "vite", "build": "vite build", "preview": "vite preview" },
        "dependencies": {
          "react": "^19.0.0", "react-dom": "^19.0.0", "@google/genai": "^1.34.0",
          "lucide-react": "^0.562.0", "date-fns": "^4.1.0", "jszip": "^3.10.1"
        },
        "devDependencies": { "vite": "^5.0.0", "@vitejs/plugin-react": "^4.0.0", "typescript": "^5.0.0" }
      };
      zip.file("package.json", JSON.stringify(packageJson, null, 2));

      const readme = `# SXAI - BOSS EDITION FINAL\n\n১. সব ফাইল GitHub-এ আপলোড করুন।\n২. Netlify-তে গিয়ে Repositor সিলেক্ট করুন।\n৩. Build Command: npm run build\n৪. Publish Directory: dist\n৫. লাইভ হয়ে গেলে Chrome-এর "Install" অপশন ব্যবহার করুন।`;
      zip.file("README.md", readme);
      
      const content = await zip.generateAsync({ type: 'blob' });
      const url = window.URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'SXAI_Final_Release.zip';
      link.click();
      window.URL.revokeObjectURL(url);
    } finally {
      setIsZipping(false);
    }
  };

  const addMessage = (role: Role, text: string, audioUrl?: string) => {
    setMessages(prev => [...prev, { id: Math.random().toString(36).substring(7), role, text, audioUrl, timestamp: new Date() }]);
  };

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans select-none">
      <header className="flex items-center justify-between px-6 py-4 pt-12 bg-slate-900/95 border-b border-indigo-500/20 backdrop-blur-3xl z-30 pt-safe">
        <div className="flex items-center gap-4" onClick={() => setShowSystemOverlay(true)}>
          <div className="relative w-12 h-12 rounded-xl bg-slate-950 flex items-center justify-center border border-white/10 overflow-hidden shadow-2xl">
            <span className="text-xl font-black italic bg-gradient-to-br from-indigo-300 to-purple-400 bg-clip-text text-transparent">SX</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-black italic">SXAI</h1>
              {isInstalled && <ShieldCheck size={14} className="text-green-400" />}
            </div>
            <div className="text-[8px] text-indigo-400 font-bold uppercase tracking-widest flex items-center gap-1">
              <Zap size={8} className="animate-pulse" /> Final Release V5
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
           <button onClick={downloadProjectAsZip} disabled={isZipping} className="p-2.5 bg-indigo-600/10 rounded-xl text-indigo-400 border border-indigo-500/20 active:scale-90 transition-all">
             {isZipping ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
           </button>
           <button onClick={() => setShowSystemOverlay(true)} className="p-2.5 bg-slate-800 rounded-xl text-slate-400 border border-white/5"><Settings size={18} /></button>
        </div>
      </header>

      <main className="flex-1 relative overflow-hidden">
        {viewMode === 'chat' ? <ChatInterface messages={messages} onSendMessage={addMessage} /> : <VoiceCallOverlay onEndCall={() => setViewMode('chat')} />}

        {showSystemOverlay && (
          <div className="absolute inset-0 bg-slate-950/98 backdrop-blur-3xl z-50 flex flex-col p-6 animate-in slide-in-from-bottom duration-300 overflow-y-auto">
            <div className="flex justify-between items-center mb-6 mt-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-600/20 rounded-xl flex items-center justify-center border border-indigo-500/30 text-indigo-400"><Rocket size={20} /></div>
                <h2 className="text-lg font-black uppercase tracking-wider italic text-white">ডিপ্লয়মেন্ট চেকলিস্ট</h2>
              </div>
              <button onClick={() => setShowSystemOverlay(false)} className="p-2 bg-white/5 rounded-xl"><X size={24} /></button>
            </div>

            <div className="space-y-4 pb-12">
              <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-4 opacity-10"><Zap size={100} /></div>
                 <h3 className="text-xl font-black text-white mb-4 italic">এখন যা করবেন বস:</h3>
                 
                 <div className="space-y-4">
                    <div className="flex gap-4 items-center">
                      <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">১</div>
                      <p className="text-[11px] text-white/90 font-medium">সবুজ **"Create repository"** বাটনে ক্লিক করুন।</p>
                    </div>
                    <div className="flex gap-4 items-center">
                      <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">২</div>
                      <p className="text-[11px] text-white/90 font-medium">**"uploading an existing file"** অপশনে যান।</p>
                    </div>
                    <div className="flex gap-4 items-center">
                      <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">৩</div>
                      <p className="text-[11px] text-white/90 font-medium">আনজিপ করা সব ফাইল সিলেক্ট করে **Commit** করুন।</p>
                    </div>
                 </div>
              </div>

              <div className="p-5 bg-slate-900 border border-white/5 rounded-3xl">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Deploy Commands</h4>
                <div className="space-y-3">
                   <div className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5">
                      <span className="text-[10px] text-slate-400 font-mono">Build Command</span>
                      <span className="text-[10px] text-indigo-400 font-mono">npm run build</span>
                   </div>
                   <div className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5">
                      <span className="text-[10px] text-slate-400 font-mono">Publish Dir</span>
                      <span className="text-[10px] text-indigo-400 font-mono">dist</span>
                   </div>
                </div>
              </div>

              <button 
                onClick={downloadProjectAsZip} 
                disabled={isZipping}
                className="w-full py-5 bg-white text-slate-950 rounded-2xl font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-3 shadow-xl active:scale-95 transition-all"
              >
                {isZipping ? <Loader2 className="animate-spin" size={16} /> : <Download size={16} />}
                সবশেষ জিপ ডাউনলোড (V5)
              </button>

              <div className="grid grid-cols-1 gap-3">
                 <button onClick={() => window.open('https://github.com/vsvgs07-cloud/sxai-boss', '_blank')} className="p-4 bg-slate-800 rounded-2xl border border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                       <Github size={20} className="text-slate-400" />
                       <span className="text-[11px] font-bold text-slate-300">রিপোজিটরিতে যান</span>
                    </div>
                    <ExternalLink size={14} className="text-slate-600" />
                 </button>
              </div>

              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-2xl">
                 <p className="text-[9px] text-blue-400 text-center uppercase font-black tracking-widest">Netlify-তে হোস্ট হয়ে গেলে আমাকে একবার মেসেজ দিবেন বস!</p>
              </div>
            </div>
          </div>
        )}
      </main>

      <div className="md:hidden flex items-center justify-around py-5 bg-slate-900/90 border-t border-white/5 pb-safe backdrop-blur-xl">
         <button onClick={() => setViewMode('chat')} className={`flex flex-col items-center gap-1.5 ${viewMode === 'chat' ? 'text-indigo-400' : 'text-slate-600'}`}>
            <MessageSquare size={24} />
            <span className="text-[8px] font-black uppercase tracking-widest">মেসেজ</span>
         </button>
         <button onClick={() => setViewMode('call')} className={`flex flex-col items-center gap-1.5 ${viewMode === 'call' ? 'text-green-400' : 'text-slate-600'}`}>
            <Phone size={24} />
            <span className="text-[8px] font-black uppercase tracking-widest">ভয়েস কল</span>
         </button>
      </div>
    </div>
  );
}

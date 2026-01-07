
import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { GoogleGenAI, Modality } from "@google/genai";
import { User, LiveSession } from '../types';
import { Radio, Users, ShieldCheck, Heart, Send, Mic, MicOff, Camera, Video as VideoIcon, Loader2, X, MessageSquare, AlertTriangle } from 'lucide-react';

// Manual base64 encoding function as per Gemini API guidelines to avoid stack limits and external dependencies
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

interface LiveRoomProps {
  currentUser: User | null;
  allUsers: User[];
  lives: LiveSession[];
}

const LiveRoom: React.FC<LiveRoomProps> = ({ currentUser, allUsers, lives }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isLive, setIsLive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [viewers, setViewers] = useState(Math.floor(Math.random() * 500) + 100);
  const [messages, setMessages] = useState<{user: string, text: string}[]>([]);
  const [inputText, setInputText] = useState('');
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'connecting' | 'active' | 'error'>('idle');

  const artist = allUsers.find(u => u.uid === id);
  const isOwner = currentUser?.uid === id;
  
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const startLive = async () => {
    if (!isOwner) return;
    setConnectionStatus('connecting');
    
    try {
        // 1. Verificar/Pedir Chave de API se necessário (Requisito Gemini)
        if (typeof window.aistudio !== 'undefined') {
            const hasKey = await window.aistudio.hasSelectedApiKey();
            if (!hasKey) {
                await window.aistudio.openSelectKey();
                // O fluxo assume sucesso após abrir o seletor
            }
        }

        // Initialize GoogleGenAI right before making the API call as per guidelines
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        // 2. Configuração de Áudio
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        // 3. Conectar à Live API using gemini-2.5-flash-native-audio-preview-09-2025
        const sessionPromise = ai.live.connect({
            model: 'gemini-2.5-flash-native-audio-preview-09-2025',
            callbacks: {
                onopen: () => {
                    console.log('Live API Conectada');
                    setConnectionStatus('active');
                    setIsLive(true);
                    setMessages(prev => [...prev, { user: 'SISTEMA', text: 'Você está AO VIVO na rede Campos Funk! 🔥' }]);
                    
                    // Enviar stream de áudio do microfone para o modelo
                    const source = audioContextRef.current!.createMediaStreamSource(stream);
                    const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
                    scriptProcessor.onaudioprocess = (e) => {
                        if (isMuted) return;
                        const inputData = e.inputBuffer.getChannelData(0);
                        const int16 = new Int16Array(inputData.length);
                        for (let i = 0; i < inputData.length; i++) {
                            int16[i] = inputData[i] * 32768;
                        }
                        // Encode to base64 using manual encoding function following examples
                        const base64Data = encode(new Uint8Array(int16.buffer));
                        // CRITICAL: Solely rely on sessionPromise resolves to send data back to model
                        sessionPromise.then(session => {
                            session.sendRealtimeInput({ 
                                media: { data: base64Data, mimeType: 'audio/pcm;rate=16000' } 
                            });
                        });
                    };
                    source.connect(scriptProcessor);
                    scriptProcessor.connect(audioContextRef.current!.destination);
                },
                onmessage: (msg) => {
                    if (msg.serverContent?.modelTurn) {
                        // AI model turn response received
                    }
                },
                onerror: (e) => {
                    console.error("Erro Live API:", e);
                    setConnectionStatus('error');
                },
                onclose: () => {
                    setConnectionStatus('idle');
                    setIsLive(false);
                }
            },
            config: {
                responseModalities: [Modality.AUDIO],
                systemInstruction: "Você é um assistente de palco para o artista na Live do Campos Funk Oficial. Ajude-o a manter a energia alta!",
            }
        });

        sessionRef.current = await sessionPromise;

    } catch (e) {
        console.error("Falha fatal na Live:", e);
        setConnectionStatus('error');
    }
  };

  const stopLive = () => {
    if (sessionRef.current) {
        sessionRef.current.close();
    }
    if (audioContextRef.current) {
        audioContextRef.current.close();
    }
    setIsLive(false);
    setConnectionStatus('idle');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    setMessages(prev => [...prev, { user: currentUser?.name || 'Ouvinte', text: inputText }]);
    setInputText('');
  };

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col lg:flex-row gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Video/Main View */}
      <div className="flex-1 bg-black rounded-[40px] overflow-hidden relative border border-zinc-900 shadow-2xl">
        {!isLive && isOwner ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950 p-12 text-center space-y-8">
            <div className="w-32 h-32 bg-yellow-500/10 rounded-full flex items-center justify-center animate-pulse">
                <Radio size={64} className="text-yellow-500" />
            </div>
            <div>
              <h1 className="text-4xl font-black italic uppercase text-white tracking-tighter mb-4">PRONTO PARA O SHOW?</h1>
              <p className="text-zinc-500 font-bold text-xs uppercase tracking-[0.2em] max-w-sm mx-auto">
                Sua Live será transmitida para toda a comunidade Campos Funk com processamento de áudio inteligente.
              </p>
            </div>
            
            {connectionStatus === 'connecting' ? (
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="animate-spin text-yellow-500" size={40} />
                    <span className="text-zinc-500 font-black text-[10px] uppercase tracking-widest">Sincronizando com a base...</span>
                </div>
            ) : connectionStatus === 'error' ? (
                <div className="flex flex-col items-center gap-4">
                    <div className="flex items-center gap-2 text-red-500 bg-red-500/10 px-4 py-2 rounded-full border border-red-500/20">
                        <AlertTriangle size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Erro de conexão</span>
                    </div>
                    <button onClick={startLive} className="text-yellow-500 font-black text-[10px] uppercase tracking-widest hover:underline">Tentar Novamente</button>
                </div>
            ) : (
                <button 
                  onClick={startLive}
                  className="px-12 py-5 bg-yellow-500 text-black font-black rounded-2xl hover:bg-yellow-400 transition-all shadow-xl shadow-yellow-500/20 uppercase text-xs tracking-[0.2em]"
                >
                  ABRIR LIVE OFICIAL
                </button>
            )}
          </div>
        ) : (
          <>
            <div className="w-full h-full bg-gradient-to-br from-zinc-900 to-black relative">
               {isCameraOn ? (
                 <img src={artist?.avatarUrl || `https://picsum.photos/seed/${id}/800/600`} className="w-full h-full object-cover opacity-60" alt="Live" />
               ) : (
                 <div className="w-full h-full flex items-center justify-center">
                    <Radio size={120} className="text-zinc-800 animate-pulse" />
                 </div>
               )}

               <div className="absolute top-6 left-6 flex items-center gap-3">
                  <div className="bg-red-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase animate-pulse flex items-center gap-1.5 shadow-lg shadow-red-600/30">
                    <div className="w-2 h-2 bg-white rounded-full" /> AO VIVO
                  </div>
                  <div className="bg-black/60 backdrop-blur-md text-white text-[10px] font-black px-3 py-1 rounded-full uppercase border border-white/10 flex items-center gap-2">
                    <Users size={12} /> {viewers.toLocaleString()}
                  </div>
               </div>

               <div className="absolute top-6 right-6 flex gap-2">
                  {isOwner && (
                    <button onClick={stopLive} className="bg-red-600 text-white px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-red-700 transition-colors">
                        Encerrar
                    </button>
                  )}
                  <button onClick={() => navigate('/')} className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-full backdrop-blur-md transition-colors border border-white/10">
                    <X size={20} />
                  </button>
               </div>

               <div className="absolute bottom-10 left-10 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden ring-4 ring-yellow-500 shadow-xl">
                    <img src={artist?.avatarUrl || `https://picsum.photos/seed/${id}/200`} alt={artist?.name} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter">{artist?.name}</h2>
                      {artist?.verified && <ShieldCheck className="text-yellow-500" fill="currentColor" />}
                    </div>
                    <p className="text-zinc-400 text-[10px] font-black uppercase tracking-widest">{artist?.bio?.slice(0, 40) || 'Ao vivo no Campos Funk!'}</p>
                  </div>
               </div>

               {isOwner && (
                 <div className="absolute bottom-10 right-10 flex gap-4">
                    <button onClick={() => setIsMuted(!isMuted)} className={`p-4 rounded-2xl backdrop-blur-md border border-white/10 transition-colors ${isMuted ? 'bg-red-600/40 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}>
                      {isMuted ? <MicOff /> : <Mic />}
                    </button>
                    <button onClick={() => setIsCameraOn(!isCameraOn)} className={`p-4 rounded-2xl backdrop-blur-md border border-white/10 transition-colors ${!isCameraOn ? 'bg-red-600/40 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}>
                      <VideoIcon />
                    </button>
                 </div>
               )}
            </div>
          </>
        )}
      </div>

      {/* Chat / Interaction */}
      <div className="w-full lg:w-96 bg-zinc-900 border border-zinc-800 rounded-[40px] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-zinc-800 flex items-center gap-3">
          <MessageSquare className="text-yellow-500" size={20} />
          <h3 className="font-black text-white italic uppercase tracking-widest text-sm">Chat da Galera</h3>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
          {messages.map((m, i) => (
            <div key={i} className="animate-in slide-in-from-left-2 duration-300">
              <span className={`text-[10px] font-black uppercase mr-2 tracking-tighter ${m.user === 'SISTEMA' ? 'text-red-500' : 'text-yellow-500'}`}>{m.user}:</span>
              <span className="text-xs font-medium text-zinc-300 leading-relaxed">{m.text}</span>
            </div>
          ))}
          {messages.length === 0 && (
            <div className="text-center py-20">
               <p className="text-zinc-600 text-[10px] font-black uppercase tracking-widest">O chat está pronto. Comece a conversa!</p>
            </div>
          )}
        </div>

        <form onSubmit={handleSendMessage} className="p-6 bg-zinc-950 border-t border-zinc-800">
           <div className="relative">
              <input 
                type="text" 
                placeholder="Mande um salve..." 
                className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl py-4 pl-6 pr-14 text-xs font-bold text-white outline-none focus:ring-2 focus:ring-yellow-500 transition-all"
                value={inputText}
                onChange={e => setInputText(e.target.value)}
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-yellow-500 text-black rounded-xl hover:scale-105 transition-transform shadow-lg shadow-yellow-500/20">
                <Send size={16} />
              </button>
           </div>
        </form>
      </div>
    </div>
  );
};

export default LiveRoom;


import React, { useState, useRef } from 'react';
import { Music as MusicIcon, CheckCircle, Upload as UploadIcon, FileAudio, FileVideo, X, Check, Loader2, Image as ImageIcon, AlertTriangle, DollarSign, Film } from 'lucide-react';
import { User, Music, Video } from '../types';
import { useNavigate } from 'react-router-dom';

interface UploadProps {
  user: User;
  onUploadSuccess: (music: Music) => void;
  onVideoSuccess: (video: Video) => void;
}

const Upload: React.FC<UploadProps> = ({ user, onUploadSuccess, onVideoSuccess }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'music' | 'video'>('music');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState<'idle' | 'success'>('idle');
  const [title, setTitle] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  
  // Music States
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [coverBase64, setCoverBase64] = useState<string | null>(null);
  
  // Video States
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);

  const videoInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const handleAudioSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setUploadError(null);

    if (file) {
      setAudioFile(file);
      setIsUploading(true);
      const reader = new FileReader();
      reader.onload = () => {
        setAudioBase64(reader.result as string);
        setIsUploading(false);
      };
      reader.onerror = () => {
        setUploadError("Erro ao processar arquivo de áudio.");
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setCoverBase64(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const removeAudio = () => {
    setAudioFile(null);
    setAudioBase64(null);
    if (audioInputRef.current) audioInputRef.current.value = '';
  };

  const handlePublishMusic = () => {
    if (!title.trim() || !audioBase64) {
      setUploadError("Preencha o título e selecione um áudio.");
      return;
    }
    
    setIsUploading(true);
    setUploadError(null);

    // Agora sem limites artificiais de tamanho!
    setTimeout(() => {
      try {
        const newMusic: Music = {
          id: `m-${Date.now()}`,
          title: title.trim().toUpperCase(),
          artist: user.name,
          artistId: user.uid,
          musicUrl: audioBase64,
          coverUrl: coverBase64 || `https://picsum.photos/seed/${Date.now()}/400`,
          approved: true, 
          createdAt: new Date().toLocaleDateString('pt-BR'),
          plays: 0
        };
        
        onUploadSuccess(newMusic);
        setUploadStep('success');
        
        setTimeout(() => {
          setIsUploading(false);
          navigate('/');
        }, 1500);
        
      } catch (err) {
        setUploadError("Ocorreu um erro ao salvar seu hit. Verifique se há espaço livre no seu dispositivo.");
        setIsUploading(false);
      }
    }, 500);
  };

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoFile(file);
      const reader = new FileReader();
      reader.onload = () => setVideoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handlePublishVideo = () => {
    if (!videoPreview || !title.trim()) return;
    setIsUploading(true);
    setTimeout(() => {
      onVideoSuccess({
        id: `v-${Date.now()}`,
        title: title.trim().toUpperCase(),
        artistId: user.uid,
        artistName: user.name,
        videoUrl: videoPreview,
        thumbnailUrl: `https://picsum.photos/seed/${Date.now()}/400/700`,
        createdAt: new Date().toISOString(),
        likes: 0
      });
      setUploadStep('success');
      setTimeout(() => {
        setIsUploading(false);
        navigate('/videos');
      }, 1500);
    }, 1500);
  };

  if (uploadStep === 'success') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center animate-in zoom-in duration-500">
        <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mb-6 shadow-2xl shadow-green-500/20">
          <CheckCircle className="text-white" size={48} />
        </div>
        <h2 className="text-3xl font-black italic uppercase text-white tracking-tighter mb-2">HIT LANÇADO!</h2>
        <p className="text-zinc-500 font-bold text-[10px] uppercase tracking-widest">Seu som está na pista, sem limites!</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-12 px-4 pb-32">
      <div className="mb-10 text-center md:text-left">
        <h1 className="text-4xl font-black mb-2 tracking-tighter italic uppercase">CRIAR <span className="text-yellow-500">CONTEÚDO</span></h1>
        <p className="text-zinc-500 font-bold text-xs uppercase tracking-widest">Lance seu som brabo na rede oficial.</p>
      </div>

      <div className="flex gap-2 p-1.5 bg-zinc-900 rounded-[24px] border border-zinc-800 mb-8">
        <button 
          onClick={() => setActiveTab('music')}
          className={`flex-1 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-3 ${activeTab === 'music' ? 'bg-yellow-500 text-black shadow-lg' : 'text-zinc-500 hover:text-white'}`}
        >
          <MusicIcon size={18} /> LANÇAR MÚSICA
        </button>
        <button 
          onClick={() => setActiveTab('video')}
          className={`flex-1 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-3 ${activeTab === 'video' ? 'bg-yellow-500 text-black shadow-lg' : 'text-zinc-500 hover:text-white'}`}
        >
          <Film size={18} /> POSTAR VÍDEO
        </button>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-[40px] p-8 md:p-12 shadow-2xl">
        {uploadError && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-500 text-[11px] font-black uppercase leading-tight">
            <AlertTriangle size={20} className="shrink-0" />
            {uploadError}
          </div>
        )}

        {activeTab === 'music' ? (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div 
                onClick={() => coverInputRef.current?.click()}
                className="aspect-square bg-zinc-950 border-2 border-dashed border-zinc-800 rounded-3xl flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-yellow-500/50 transition-all overflow-hidden relative group"
              >
                <input type="file" ref={coverInputRef} className="hidden" accept="image/*" onChange={handleCoverSelect} />
                {coverBase64 ? (
                  <>
                    <img src={coverBase64} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white font-black text-[10px] uppercase">
                      <ImageIcon size={24} className="mb-1 text-yellow-500" /> Alterar Capa
                    </div>
                  </>
                ) : (
                  <>
                    <ImageIcon size={32} className="text-zinc-700" />
                    <span className="text-[10px] font-black text-zinc-600 uppercase">Capa do Hit</span>
                  </>
                )}
              </div>

              <div 
                onClick={() => !audioFile && audioInputRef.current?.click()}
                className={`aspect-square bg-zinc-950 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center gap-3 transition-all ${audioFile ? 'border-green-500/30' : 'border-zinc-800 cursor-pointer hover:border-yellow-500/50'}`}
              >
                <input type="file" ref={audioInputRef} className="hidden" accept="audio/*" onChange={handleAudioSelect} />
                {isUploading && !audioBase64 ? (
                   <Loader2 className="animate-spin text-yellow-500" size={32} />
                ) : audioFile ? (
                  <div className="text-center p-4">
                    <CheckCircle size={32} className="text-green-500 mx-auto mb-2" />
                    <p className="text-[10px] font-black text-white uppercase truncate max-w-[120px]">{audioFile.name}</p>
                    <button onClick={(e) => {e.stopPropagation(); removeAudio()}} className="text-[9px] text-red-500 font-black uppercase mt-2">Remover</button>
                  </div>
                ) : (
                  <>
                    <FileAudio size={32} className="text-zinc-700" />
                    <span className="text-[10px] font-black text-zinc-600 uppercase">Selecionar MP3</span>
                  </>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest ml-1">NOME DO HIT</label>
                <input 
                  type="text" 
                  placeholder="EX: NOVINHA DO GRAU" 
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl py-5 px-6 text-sm font-black uppercase text-white outline-none focus:ring-2 focus:ring-yellow-500"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                />
              </div>

              <button 
                onClick={handlePublishMusic}
                disabled={!title.trim() || !audioBase64 || isUploading}
                className="w-full bg-yellow-500 text-black font-black py-5 rounded-2xl shadow-xl shadow-yellow-500/20 uppercase tracking-[0.2em] text-xs transition-all hover:bg-yellow-400 disabled:opacity-50 flex items-center justify-center gap-3"
              >
                {isUploading ? <Loader2 className="animate-spin" size={18} /> : <Check size={18} />}
                PUBLICAR AGORA
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {!videoPreview ? (
              <div 
                onClick={() => videoInputRef.current?.click()}
                className="p-16 border-2 border-dashed border-zinc-800 rounded-[40px] flex flex-col items-center gap-4 text-center hover:border-yellow-500/50 transition-all cursor-pointer bg-zinc-950/20"
              >
                <input type="file" ref={videoInputRef} className="hidden" accept="video/*" onChange={handleVideoSelect} />
                <FileVideo size={40} className="text-zinc-700" />
                <p className="text-sm font-black text-white uppercase tracking-tight">Upload de Clipe</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative aspect-video rounded-3xl overflow-hidden bg-black">
                  <video src={videoPreview} className="w-full h-full object-cover" controls />
                </div>
                <input 
                  type="text" 
                  placeholder="LEGENDA DO VÍDEO" 
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl py-5 px-6 text-sm font-black uppercase text-white outline-none"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                />
                <button 
                  onClick={handlePublishVideo} 
                  disabled={!title.trim() || isUploading}
                  className="w-full bg-yellow-500 text-black font-black py-5 rounded-2xl uppercase text-xs tracking-widest shadow-xl shadow-yellow-500/20"
                >
                  {isUploading ? <Loader2 className="animate-spin mx-auto" size={18} /> : 'POSTAR CLIPE'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Upload;

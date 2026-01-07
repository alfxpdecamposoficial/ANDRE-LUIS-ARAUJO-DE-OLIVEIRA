
import React, { useState, useEffect } from 'react';
import { Video, User } from '../types';
import { Heart, MessageCircle, Share2, Music, ShieldCheck, Film, Check, X, Send, User as UserIcon, Volume2, VolumeX } from 'lucide-react';

interface Comment {
  id: string;
  userName: string;
  text: string;
  timestamp: string;
}

interface VideosFeedProps {
  videos: Video[];
  allUsers: User[];
}

const VideosFeed: React.FC<VideosFeedProps> = ({ videos, allUsers }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [likedVideos, setLikedVideos] = useState<Set<string>>(new Set());
  const [activeCommentsId, setActiveCommentsId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [isMuted, setIsMuted] = useState(true); // Inicia mutado por segurança dos navegadores
  
  const [commentsByVideo, setCommentsByVideo] = useState<Record<string, Comment[]>>({});

  useEffect(() => {
    const initialComments: Record<string, Comment[]> = {};
    videos.forEach(v => {
      initialComments[v.id] = [
        { id: 'c1', userName: 'DJ Campos', text: 'Essa track tá pesada! 🔥', timestamp: '2m' },
        { id: 'c2', userName: 'Baile de Rua', text: 'O brabo tem nome!', timestamp: '5m' }
      ];
    });
    setCommentsByVideo(initialComments);
  }, [videos]);

  const handleShare = async (video: Video) => {
    const shareUrl = window.location.origin + "/#/videos";
    const shareText = `Olha esse clipe do ${video.artistName} no Campos Funk! 🔥`;
    
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Campos Funk', text: shareText, url: shareUrl });
      } catch (err) {}
    } else {
      navigator.clipboard.writeText(shareUrl);
      setCopiedId(video.id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  const handleLike = (videoId: string) => {
    setLikedVideos(prev => {
      const newSet = new Set(prev);
      if (newSet.has(videoId)) {
        newSet.delete(videoId);
      } else {
        newSet.add(videoId);
      }
      return newSet;
    });
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !activeCommentsId) return;

    const newComment: Comment = {
      id: Date.now().toString(),
      userName: 'Você',
      text: commentText,
      timestamp: 'Agora'
    };

    setCommentsByVideo(prev => ({
      ...prev,
      [activeCommentsId]: [newComment, ...(prev[activeCommentsId] || [])]
    }));
    setCommentText('');
  };

  if (videos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center space-y-6">
        <div className="w-20 h-20 bg-zinc-900 rounded-full flex items-center justify-center border border-zinc-800">
          <Film size={40} className="text-zinc-600" />
        </div>
        <div>
          <h2 className="text-2xl font-black italic uppercase text-white tracking-tighter">Sem vídeos ainda</h2>
          <p className="text-zinc-500 font-bold text-[10px] uppercase tracking-widest">Os artistas estão preparando os próximos clipes.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-120px)] w-full max-w-lg mx-auto snap-y snap-mandatory overflow-y-auto no-scrollbar pb-32">
      {videos.map((video) => {
        const artist = allUsers.find(u => u.uid === video.artistId);
        const isLiked = likedVideos.has(video.id);
        const displayLikes = isLiked ? video.likes + 1 : video.likes;
        const videoComments = commentsByVideo[video.id] || [];

        return (
          <div key={video.id} className="h-full w-full snap-start relative bg-black rounded-[40px] overflow-hidden mb-4 border border-zinc-900 group">
            <video 
              src={video.videoUrl} 
              autoPlay 
              loop 
              muted={isMuted} 
              playsInline
              className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
            />
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent pointer-events-none" />
            
            {/* Controle de Volume Flutuante */}
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className="absolute top-6 right-6 z-30 p-4 bg-black/40 backdrop-blur-md rounded-full border border-white/10 text-white hover:bg-yellow-500 hover:text-black transition-all"
            >
              {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
            </button>

            {activeCommentsId === video.id && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-md z-20 flex flex-col animate-in fade-in slide-in-from-bottom-10 duration-300">
                <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-2">
                    <MessageCircle size={16} className="text-yellow-500" /> Comentários ({videoComments.length})
                  </h4>
                  <button 
                    onClick={() => setActiveCommentsId(null)}
                    className="p-2 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
                  {videoComments.map(comment => (
                    <div key={comment.id} className="flex gap-3 animate-in fade-in slide-in-from-left-2 duration-300">
                      <div className="w-8 h-8 bg-zinc-800 rounded-full flex items-center justify-center shrink-0 border border-zinc-700">
                        <UserIcon size={14} className="text-zinc-500" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black text-yellow-500 uppercase tracking-tight">{comment.userName}</span>
                          <span className="text-[8px] text-zinc-600 font-bold uppercase">{comment.timestamp}</span>
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed font-medium">{comment.text}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendComment} className="p-6 bg-zinc-950 border-t border-zinc-800 flex gap-3">
                  <input 
                    type="text" 
                    placeholder="Mande seu salve..." 
                    className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-xs font-bold text-white outline-none focus:ring-2 focus:ring-yellow-500 transition-all placeholder:text-zinc-600"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    autoFocus
                  />
                  <button 
                    type="submit"
                    className="bg-yellow-500 text-black p-3 rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-yellow-500/20"
                  >
                    <Send size={18} />
                  </button>
                </form>
              </div>
            )}

            <div className="absolute bottom-0 left-0 right-0 p-8 flex items-end justify-between gap-4">
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full overflow-hidden ring-2 ring-yellow-500 shadow-lg">
                    <img src={artist?.avatarUrl || `https://picsum.photos/seed/${video.artistId}/200`} alt={video.artistName} />
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <h3 className="font-black text-white italic uppercase tracking-tighter">{video.artistName}</h3>
                      {artist?.verified && <ShieldCheck size={14} className="text-yellow-500" fill="currentColor" />}
                    </div>
                    <p className="text-xs font-medium text-zinc-300 line-clamp-2">{video.title}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full w-fit border border-white/10">
                  <Music size={14} className="text-yellow-500 animate-spin-slow" />
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">Som Original - {video.artistName}</span>
                </div>
              </div>

              <div className="flex flex-col gap-6 items-center">
                <button 
                  onClick={() => handleLike(video.id)}
                  className="group flex flex-col items-center gap-1 transition-transform active:scale-125"
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-xl ${isLiked ? 'bg-red-500 text-white animate-pulse' : 'bg-white/10 backdrop-blur-md text-white hover:bg-red-500/20'}`}>
                    <Heart size={24} fill={isLiked ? "currentColor" : "none"} className={isLiked ? "text-white" : "text-white"} />
                  </div>
                  <span className={`text-[10px] font-black transition-colors ${isLiked ? 'text-red-500' : 'text-white'}`}>
                    {displayLikes.toLocaleString()}
                  </span>
                </button>
                
                <button 
                  onClick={() => setActiveCommentsId(video.id)}
                  className="flex flex-col items-center gap-1 hover:scale-110 transition-transform"
                >
                  <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-yellow-500/20 transition-colors">
                    <MessageCircle size={24} className="text-white" />
                  </div>
                  <span className="text-[10px] font-black text-white uppercase tracking-tighter">
                    {videoComments.length}
                  </span>
                </button>

                <button 
                  onClick={() => handleShare(video)}
                  className="flex flex-col items-center gap-1 relative group"
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-xl ${copiedId === video.id ? 'bg-green-500' : 'bg-white/10 backdrop-blur-md hover:bg-zinc-800'}`}>
                    {copiedId === video.id ? <Check size={24} className="text-white" /> : <Share2 size={24} className="text-white" />}
                  </div>
                  <span className={`text-[10px] font-black transition-colors uppercase tracking-tighter ${copiedId === video.id ? 'text-green-500' : 'text-white'}`}>
                    {copiedId === video.id ? 'Copiado!' : 'Compartilhar'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default VideosFeed;

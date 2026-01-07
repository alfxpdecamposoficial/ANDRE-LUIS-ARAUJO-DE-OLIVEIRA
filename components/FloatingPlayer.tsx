
import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Download, ShieldCheck, Share2, Repeat, Shuffle } from 'lucide-react';
import { Music } from '../types';

interface FloatingPlayerProps {
  music: Music | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onDownload: (music: Music) => void;
  onTrackEnd: () => void;
  onShare: () => void;
  isArtistVerified?: boolean;
}

const FloatingPlayer: React.FC<FloatingPlayerProps> = ({ music, isPlaying, onTogglePlay, onDownload, onTrackEnd, onShare, isArtistVerified }) => {
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (music && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = music.musicUrl;
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play().catch(() => {});
      }
    }
  }, [music?.id]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) audioRef.current.play().catch(() => {});
      else audioRef.current.pause();
    }
  }, [isPlaying]);

  const handleTimeUpdate = () => {
    if (audioRef.current && audioRef.current.duration) {
      setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
    }
  };

  if (!music) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 h-20 bg-dark border-t border-white/5 px-4 md:px-8 z-50 flex items-center justify-between gap-4">
      <audio ref={audioRef} onTimeUpdate={handleTimeUpdate} onEnded={onTrackEnd} />

      {/* Info */}
      <div className="flex items-center gap-3 w-1/4 min-w-[150px]">
        <img src={music.coverUrl} className="w-12 h-12 rounded shadow-lg object-cover" />
        <div className="overflow-hidden">
          <h4 className="text-sm font-bold text-white truncate leading-tight">{music.title}</h4>
          <p className="text-xs text-zinc-400 truncate hover:text-white cursor-pointer">{music.artist}</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center flex-1 max-w-2xl px-4">
        <div className="flex items-center gap-6 mb-1">
          <button className="text-zinc-400 hover:text-white"><Shuffle size={16} /></button>
          <button className="text-zinc-400 hover:text-white"><SkipBack size={20} /></button>
          <button onClick={onTogglePlay} className="w-10 h-10 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all">
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} className="ml-1" fill="currentColor" />}
          </button>
          <button className="text-zinc-400 hover:text-white"><SkipForward size={20} /></button>
          <button className="text-zinc-400 hover:text-white"><Repeat size={16} /></button>
        </div>
        <div className="w-full flex items-center gap-3">
          <span className="text-[10px] text-zinc-500 font-medium w-8 text-right">
            {audioRef.current ? formatTime(audioRef.current.currentTime) : '0:00'}
          </span>
          <div className="flex-1 h-1 bg-zinc-800 rounded-full relative overflow-hidden group cursor-pointer">
            <div 
              className="absolute h-full bg-[#ff5500] transition-all" 
              style={{ width: `${progress}%` }} 
            />
          </div>
          <span className="text-[10px] text-zinc-500 font-medium w-8">
            {audioRef.current ? formatTime(audioRef.current.duration) : '0:00'}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4 w-1/4 justify-end">
        <button onClick={onShare} className="text-zinc-400 hover:text-white"><Share2 size={18} /></button>
        <button onClick={() => onDownload(music)} className="text-zinc-400 hover:text-white hidden sm:block"><Download size={18} /></button>
        <div className="flex items-center gap-2 text-zinc-500 group">
          <Volume2 size={18} className="group-hover:text-white" />
          <div className="w-20 h-1 bg-zinc-800 rounded-full"><div className="w-2/3 h-full bg-zinc-500" /></div>
        </div>
      </div>
    </div>
  );
};

function formatTime(seconds: number): string {
  if (!seconds || isNaN(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default FloatingPlayer;


import React, { useState, useMemo } from 'react';
import { Play, Search, ShieldCheck, Film, Download, Share2, ChevronRight, TrendingUp, Sparkles, User as UserIcon } from 'lucide-react';
import { Music, User, Video } from '../types';
import { useNavigate } from 'react-router-dom';

interface HomeProps {
  currentUser: User | null;
  musics: Music[];
  videos: Video[];
  allUsers: User[];
  onPlay: (music: Music) => void;
  onDownload: (music: Music) => void;
  onShare: (music: Music) => void;
}

const TrackCard: React.FC<{ music: Music; onPlay: (music: Music) => void }> = ({ music, onPlay }) => (
  <div 
    className="flex-shrink-0 w-40 md:w-48 group cursor-pointer"
    onClick={() => onPlay(music)}
  >
    <div className="relative aspect-square mb-2 overflow-hidden shadow-lg border border-white/5 bg-zinc-900">
      <img src={music.coverUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={music.title} />
      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
        <div className="w-12 h-12 bg-[#ff5500] rounded-full flex items-center justify-center shadow-xl transform scale-90 group-hover:scale-100 transition-transform">
          <Play fill="white" className="text-white ml-1" size={24} />
        </div>
      </div>
    </div>
    <h4 className="text-sm font-bold text-white truncate leading-tight uppercase tracking-tighter">{music.title}</h4>
    <p className="text-[10px] text-zinc-500 truncate mt-1 hover:text-white font-bold">{music.artist}</p>
  </div>
);

const Home: React.FC<HomeProps> = ({ currentUser, musics, videos, allUsers, onPlay, onDownload, onShare }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  
  // Garante que as músicas mais novas apareçam primeiro em toda a plataforma
  const communityMusics = useMemo(() => [...musics].sort((a, b) => b.id.localeCompare(a.id)), [musics]);

  const filteredMusics = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return [];
    return communityMusics.filter(m => 
      m.title.toLowerCase().includes(term) || m.artist.toLowerCase().includes(term)
    );
  }, [communityMusics, searchTerm]);

  const filteredArtists = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return [];
    return allUsers.filter(u => 
      u.role === 'artist' && 
      (u.name.toLowerCase().includes(term) || u.username?.toLowerCase().includes(term))
    );
  }, [allUsers, searchTerm]);

  const featuredArtists = useMemo(() => 
    allUsers.filter(u => u.role === 'artist').sort((a,b) => (b.followersCount || 0) - (a.followersCount || 0))
  , [allUsers]);

  return (
    <div className="pb-32 pt-4">
      <div className="relative mb-12 flex flex-col md:flex-row gap-6 md:items-center justify-between">
        <div>
           <h1 className="text-4xl font-black tracking-tighter text-white italic uppercase leading-none">Descobrir</h1>
           <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-2">Acompanhe os hits de toda a comunidade</p>
        </div>
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
          <input 
            type="text" 
            placeholder="Buscar música ou MC..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#222] border-none rounded-md py-3.5 pl-12 pr-4 text-sm text-white focus:ring-1 focus:ring-[#ff5500] outline-none transition-all"
          />
        </div>
      </div>

      {searchTerm ? (
        <div className="space-y-12 animate-in fade-in duration-300">
          {filteredArtists.length > 0 && (
            <section>
              <h2 className="text-xs font-black text-zinc-500 uppercase tracking-[0.2em] mb-6 border-b border-white/5 pb-2">Artistas Encontrados</h2>
              <div className="flex gap-6 overflow-x-auto pb-4 no-scrollbar">
                {filteredArtists.map(artist => (
                  <div key={artist.uid} onClick={() => navigate(`/user/${artist.uid}`)} className="flex-shrink-0 flex flex-col items-center group cursor-pointer w-28 text-center">
                    <div className="w-24 h-24 rounded-full overflow-hidden mb-2 border border-white/5 shadow-xl">
                      <img src={artist.avatarUrl || `https://picsum.photos/seed/${artist.uid}/200`} className="w-full h-full object-cover group-hover:scale-110 transition-transform" alt={artist.name} />
                    </div>
                    <span className="text-[10px] font-black text-white uppercase truncate w-full group-hover:text-[#ff5500]">{artist.name}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="text-xs font-black text-zinc-500 uppercase tracking-[0.2em] mb-6 border-b border-white/5 pb-2">Músicas</h2>
            {filteredMusics.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                {filteredMusics.map(m => <TrackCard key={m.id} music={m} onPlay={onPlay} />)}
              </div>
            ) : filteredArtists.length === 0 ? (
              <div className="py-20 text-center">
                <p className="text-zinc-600 font-bold text-sm uppercase italic">Nenhum resultado para "{searchTerm}"</p>
              </div>
            ) : null}
          </section>
        </div>
      ) : (
        <div className="space-y-16">
          {/* Seção Principal: Novos Hits da Comunidade */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-black text-white tracking-tighter flex items-center gap-2 italic uppercase">
                  <TrendingUp className="text-[#ff5500]" size={24} /> Lançamentos da Tropa
                </h2>
                <p className="text-sm text-zinc-500 font-medium">As últimas faixas postadas por MCs de Campos.</p>
              </div>
            </div>
            <div className="flex gap-6 overflow-x-auto pb-6 no-scrollbar">
              {communityMusics.length > 0 ? communityMusics.slice(0, 10).map(m => (
                <TrackCard key={m.id} music={m} onPlay={onPlay} />
              )) : (
                <div className="w-full py-10 bg-zinc-900/20 border border-dashed border-zinc-800 rounded-3xl text-center">
                  <p className="text-zinc-600 text-xs font-black uppercase tracking-widest">Aguardando o primeiro hit da comunidade...</p>
                </div>
              )}
            </div>
          </section>

          {/* Seção: Artistas em Destaque */}
          <section>
             <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-black text-white tracking-tighter italic uppercase">Elite de Campos</h2>
                <p className="text-sm text-zinc-500 font-medium">Os perfis mais seguidos da nossa rede.</p>
              </div>
            </div>
            <div className="flex gap-8 overflow-x-auto pb-6 no-scrollbar">
              {featuredArtists.slice(0, 12).map(artist => (
                <div key={artist.uid} onClick={() => navigate(`/user/${artist.uid}`)} className="flex-shrink-0 flex flex-col items-center group cursor-pointer w-32">
                  <div className="w-32 h-32 rounded-full overflow-hidden mb-3 border border-white/5 shadow-2xl relative">
                    <img src={artist.avatarUrl || `https://picsum.photos/seed/${artist.uid}/300`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={artist.name} />
                    {artist.verified && (
                      <div className="absolute bottom-1 right-1 bg-blue-500 text-white p-1 rounded-full border-4 border-dark shadow-lg">
                        <ShieldCheck size={12} fill="currentColor" />
                      </div>
                    )}
                  </div>
                  <span className="text-xs font-black text-white truncate w-full text-center group-hover:text-[#ff5500] transition-colors uppercase tracking-tight">{artist.name}</span>
                  <span className="text-[9px] text-zinc-500 font-bold uppercase mt-0.5">{artist.followersCount || 0} SEGUIDORES</span>
                </div>
              ))}
            </div>
          </section>

          {/* Seção: Mais Ouvidas (Simulado) */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-black text-white tracking-tighter flex items-center gap-2 italic uppercase">
                  <Sparkles className="text-[#ff5500]" size={24} /> Em Alta no Baile
                </h2>
                <p className="text-sm text-zinc-500 font-medium">O que está tocando nos paredões de Campos.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
              {communityMusics.slice(0, 9).map(m => (
                <div key={m.id} onClick={() => onPlay(m)} className="flex items-center gap-4 p-3 bg-white/0 hover:bg-white/5 rounded-xl transition-all cursor-pointer group border border-transparent hover:border-white/5">
                  <div className="w-16 h-16 rounded-lg overflow-hidden shadow-lg border border-white/5">
                    <img src={m.coverUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform" alt={m.title} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-black text-white truncate group-hover:text-[#ff5500] uppercase tracking-tighter leading-none mb-1">{m.title}</h4>
                    <p className="text-[10px] text-zinc-500 truncate font-bold uppercase">{m.artist}</p>
                    <div className="flex items-center gap-3 mt-1.5 text-[9px] text-zinc-600 font-black uppercase tracking-widest">
                      <span className="flex items-center gap-1"><TrendingUp size={10} /> {m.plays} PLAYS</span>
                      <span>{m.createdAt}</span>
                    </div>
                  </div>
                  <button 
                    className="text-zinc-600 hover:text-white transition-colors p-2" 
                    onClick={(e) => { e.stopPropagation(); onShare(m); }}
                  >
                    <Share2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default Home;

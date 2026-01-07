
import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, Music, UserRole } from '../types';
import { 
  ArrowLeft, ShieldCheck, Play, Users, Disc, 
  UserPlus, UserCheck, TrendingUp, AtSign, AlignLeft, Quote 
} from 'lucide-react';

interface ArtistDetailProps {
  allUsers: User[];
  playlist: Music[];
  currentUser: User | null;
  onPlay: (music: Music) => void;
  onDownload: (music: Music) => void;
  onToggleFollow: (id: string) => void;
}

const ArtistDetail: React.FC<ArtistDetailProps> = ({ allUsers, playlist, currentUser, onPlay, onToggleFollow }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const artist = useMemo(() => allUsers.find(u => u.uid === id), [allUsers, id]);
  const artistMusics = useMemo(() => playlist.filter(m => m.artistId === id), [playlist, id]);
  const totalPlays = useMemo(() => artistMusics.reduce((acc, curr) => acc + curr.plays, 0), [artistMusics]);

  if (!artist || artist.role !== UserRole.ARTIST) {
    return <div className="p-20 text-center font-black uppercase text-zinc-500">Artista não encontrado</div>;
  }

  const isFollowing = currentUser?.followingIds?.includes(artist.uid);
  const isSelf = currentUser?.uid === artist.uid;

  return (
    <div className="pb-32 animate-in fade-in duration-700 max-w-5xl mx-auto">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-zinc-500 mb-8 font-black uppercase text-[10px] tracking-widest hover:text-white transition-colors">
        <ArrowLeft size={16} /> Voltar
      </button>

      {/* Header do Artista */}
      <div className="bg-zinc-900/50 border border-zinc-800 p-8 md:p-12 rounded-[40px] flex flex-col md:flex-row items-center gap-8 md:gap-12 shadow-2xl">
        <div className="relative shrink-0">
          <div className={`w-40 h-40 md:w-56 md:h-56 rounded-full overflow-hidden ring-4 ${artist.verified ? 'ring-yellow-500 shadow-xl shadow-yellow-500/10' : 'ring-zinc-800'}`}>
            <img src={artist.avatarUrl || `https://picsum.photos/seed/${artist.uid}/400`} className="w-full h-full object-cover" />
          </div>
          {artist.verified && (
            <div className="absolute bottom-4 right-4 bg-yellow-500 text-black p-2 rounded-full border-4 border-zinc-900">
              <ShieldCheck size={20} fill="currentColor" />
            </div>
          )}
        </div>

        <div className="flex-1 text-center md:text-left space-y-6">
          <div>
            <h1 className="text-4xl md:text-6xl font-black text-white italic tracking-tighter uppercase leading-none">{artist.name}</h1>
            <p className="text-yellow-500 font-black text-sm uppercase tracking-widest mt-2">@{artist.username?.replace('@', '')}</p>
          </div>

          <div className="flex items-center justify-center md:justify-start gap-12">
            <div>
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Seguidores</p>
              <p className="text-3xl font-black text-white">{artist.followersCount || 0}</p>
            </div>
            <div>
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Plays Totais</p>
              <p className="text-3xl font-black text-white">{totalPlays.toLocaleString()}</p>
            </div>
          </div>

          {!isSelf && (
            <button
              onClick={() => onToggleFollow(artist.uid)}
              className={`w-full md:w-auto px-10 py-5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${
                isFollowing ? 'bg-zinc-800 text-zinc-400' : 'bg-yellow-500 text-black shadow-xl shadow-yellow-500/20'
              } flex items-center justify-center gap-3`}
            >
              {isFollowing ? <UserCheck size={20} /> : <UserPlus size={20} />}
              {isFollowing ? 'SEGUINDO' : 'SEGUIR ARTISTA'}
            </button>
          )}
        </div>
      </div>

      {/* Seção de Biografia */}
      <div className="mt-8 bg-zinc-900/30 border border-zinc-900 p-8 rounded-[40px]">
        <h3 className="text-[10px] font-black text-yellow-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
          <AlignLeft size={14} /> TRAJETÓRIA DO ARTISTA
        </h3>
        {artist.bio ? (
          <div className="relative">
            <Quote className="absolute -top-4 -left-2 text-yellow-500/10 w-12 h-12 -z-10" />
            <p className="text-zinc-300 font-medium text-sm md:text-base leading-relaxed italic">
              {artist.bio}
            </p>
          </div>
        ) : (
          <p className="text-zinc-600 text-xs font-bold uppercase italic tracking-widest">Este artista ainda não escreveu sua história.</p>
        )}
      </div>

      {/* Discografia */}
      <div className="mt-12 space-y-6">
        <h2 className="text-xl font-black text-white uppercase italic tracking-tighter flex items-center gap-3 border-b border-zinc-800 pb-4">
          <Disc size={20} className="text-yellow-500" /> LANÇAMENTOS DO MC
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {artistMusics.length > 0 ? artistMusics.map(music => (
            <div key={music.id} onClick={() => onPlay(music)} className="bg-zinc-900 border border-zinc-800 p-4 rounded-3xl flex items-center gap-4 hover:border-yellow-500/30 cursor-pointer group transition-all">
              <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-zinc-800">
                <img src={music.coverUrl} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-black text-white uppercase text-sm truncate group-hover:text-yellow-500 transition-colors">{music.title}</h4>
                <p className="text-[9px] text-zinc-500 font-black uppercase tracking-widest flex items-center gap-1 mt-1">
                  <TrendingUp size={10} /> {music.plays} PLAYS
                </p>
              </div>
              <div className="bg-yellow-500/10 p-3 rounded-full group-hover:bg-yellow-500 group-hover:text-black text-yellow-500 transition-all">
                <Play fill="currentColor" size={18} />
              </div>
            </div>
          )) : (
            <div className="col-span-full py-12 text-center bg-zinc-900/20 border border-zinc-900 rounded-[40px]">
              <p className="text-zinc-600 text-xs font-black uppercase tracking-widest">Nenhuma música postada ainda.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ArtistDetail;

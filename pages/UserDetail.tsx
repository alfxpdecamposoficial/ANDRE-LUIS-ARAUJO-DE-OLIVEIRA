
import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, Music, UserRole } from '../types';
import { 
  ArrowLeft, ShieldCheck, Play, Disc, 
  UserPlus, UserCheck, TrendingUp, AlignLeft, Quote,
  Headphones, Star, UserX, Share2, MoreHorizontal
} from 'lucide-react';

interface UserDetailProps {
  allUsers: User[];
  playlist: Music[];
  currentUser: User | null;
  onPlay: (music: Music) => void;
  onDownload: (music: Music) => void;
  onToggleFollow: (id: string) => void;
}

const UserDetail: React.FC<UserDetailProps> = ({ allUsers, playlist, currentUser, onPlay, onToggleFollow }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const user = useMemo(() => allUsers.find(u => u.uid === id), [allUsers, id]);
  const userMusics = useMemo(() => playlist.filter(m => m.artistId === id), [playlist, id]);
  const totalPlays = useMemo(() => userMusics.reduce((acc, curr) => acc + curr.plays, 0), [userMusics]);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <UserX size={60} className="text-zinc-800 mb-6" />
        <h2 className="text-2xl font-bold text-white uppercase tracking-tight">Perfil não encontrado</h2>
        <button onClick={() => navigate('/')} className="mt-8 px-6 py-2 bg-[#ff5500] text-white rounded font-bold text-sm">Voltar</button>
      </div>
    );
  }

  const isFollowing = currentUser?.followingIds?.includes(user.uid);
  const isSelf = currentUser?.uid === user.uid;
  const isArtist = user.role === UserRole.ARTIST;

  return (
    <div className="pb-32 -mx-4 md:-mx-12 -mt-4 md:-mt-12 animate-in fade-in duration-500">
      {/* Profile Header (SoundCloud Style) */}
      <div className="relative h-[400px] md:h-[460px] bg-zinc-800">
        <div className="absolute inset-0 bg-gradient-to-r from-[#111] via-[#111]/80 to-transparent z-10" />
        <img 
          src={user.avatarUrl || `https://picsum.photos/seed/${user.uid}/800`} 
          className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-20"
        />
        
        <div className="absolute inset-0 z-20 p-8 md:p-16 flex flex-col justify-between">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-white/60 hover:text-white transition-colors text-sm font-bold uppercase tracking-wider">
            <ArrowLeft size={18} /> Voltar
          </button>

          <div className="flex flex-col md:flex-row items-end gap-8">
            <div className="relative group">
              <div className="w-48 h-48 md:w-64 md:h-64 rounded-full overflow-hidden border-4 border-dark shadow-2xl bg-zinc-900 ring-4 ring-white/5">
                <img src={user.avatarUrl || `https://picsum.photos/seed/${user.uid}/400`} className="w-full h-full object-cover" />
              </div>
              {user.verified && (
                <div className="absolute bottom-6 right-6 bg-blue-500 text-white p-2 rounded-full border-4 border-dark">
                  <ShieldCheck size={24} fill="currentColor" />
                </div>
              )}
            </div>

            <div className="flex-1 text-left pb-4">
              <div className="flex items-center gap-3">
                <h1 className="text-4xl md:text-7xl font-black text-white tracking-tighter leading-none mb-4">{user.name}</h1>
              </div>
              <div className="flex items-center gap-6">
                <div className="bg-white/10 px-4 py-1.5 rounded-sm backdrop-blur-md">
                   <span className="text-white font-bold text-sm tracking-tighter">@{user.username?.replace('@', '') || 'camposfunk'}</span>
                </div>
                {isArtist && (
                  <div className="text-white/60 font-bold uppercase text-[10px] tracking-widest flex items-center gap-2">
                    <Disc size={14} className="text-[#ff5500]" /> Artista Oficial
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <img 
          src={user.avatarUrl || `https://picsum.photos/seed/${user.uid}/400`} 
          className="absolute top-0 right-0 h-full w-1/3 object-cover opacity-30 mask-image-linear-left hidden lg:block"
        />
      </div>

      {/* Action Bar */}
      <div className="bg-dark border-b border-white/5 px-8 md:px-16 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {!isSelf && (
            <button
              onClick={() => onToggleFollow(user.uid)}
              className={`px-8 py-2 rounded font-bold text-sm transition-all border ${
                isFollowing ? 'bg-transparent border-white/20 text-white' : 'bg-[#ff5500] border-[#ff5500] text-white hover:bg-[#ff6600]'
              }`}
            >
              {isFollowing ? 'Seguindo' : 'Seguir'}
            </button>
          )}
          <button className="p-2 border border-white/10 rounded text-white/60 hover:text-white hover:border-white/30 transition-all"><Share2 size={18} /></button>
          <button className="p-2 border border-white/10 rounded text-white/60 hover:text-white hover:border-white/30 transition-all"><MoreHorizontal size={18} /></button>
        </div>

        <div className="flex gap-10 items-center">
          <div className="text-center">
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Seguidores</p>
            <p className="text-lg font-bold text-white">{user.followersCount || 0}</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Seguindo</p>
            <p className="text-lg font-bold text-white">{user.followingIds?.length || 0}</p>
          </div>
          {isArtist && (
            <div className="text-center">
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Faixas</p>
              <p className="text-lg font-bold text-white">{userMusics.length}</p>
            </div>
          )}
        </div>
      </div>

      {/* Profile Content */}
      <div className="px-8 md:px-16 py-12 flex flex-col lg:flex-row gap-16">
        <div className="flex-1 space-y-12">
          {isArtist && (
            <section>
              <h2 className="text-xl font-bold text-white border-b border-white/5 pb-4 mb-6">Músicas mais populares</h2>
              <div className="space-y-2">
                {userMusics.length > 0 ? userMusics.map((music, idx) => (
                  <div key={music.id} onClick={() => onPlay(music)} className="flex items-center gap-6 p-3 hover:bg-white/5 rounded transition-all cursor-pointer group border-b border-white/5 last:border-0">
                    <span className="text-zinc-600 font-bold text-xs w-4">{idx + 1}</span>
                    <img src={music.coverUrl} className="w-12 h-12 rounded shadow object-cover" />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-white truncate group-hover:text-[#ff5500]">{music.title}</h4>
                      <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest mt-1 flex items-center gap-2">
                        <TrendingUp size={10} className="text-[#ff5500]" /> {music.plays} PLAYS
                      </p>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-10 h-10 bg-[#ff5500] rounded-full flex items-center justify-center text-white">
                        <Play size={16} fill="white" className="ml-1" />
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-20 bg-zinc-900/20 rounded-xl border border-dashed border-zinc-800">
                    <p className="text-zinc-500 font-bold text-xs uppercase tracking-widest">Nenhuma música postada ainda.</p>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>

        <div className="w-full lg:w-80 space-y-12">
          <section>
             <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4 border-b border-white/5 pb-4">Sobre o artista</h3>
             {user.bio ? (
                <p className="text-sm text-zinc-300 leading-relaxed italic">{user.bio}</p>
             ) : (
                <p className="text-sm text-zinc-600 italic">Nenhuma história contada ainda.</p>
             )}
          </section>

          {isArtist && (
            <section>
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Equipe / Gravadora</h3>
              <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/5">
                <div className="w-10 h-10 rounded-full bg-[#ff5500]/20 flex items-center justify-center text-[#ff5500]">
                  <Star size={20} fill="currentColor" />
                </div>
                <span className="text-sm font-bold text-white uppercase tracking-tighter">{user.teamName || 'Independente'}</span>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDetail;

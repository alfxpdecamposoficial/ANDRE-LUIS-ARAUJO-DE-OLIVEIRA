
import React, { useState, useRef, useMemo } from 'react';
import { User, Music, Video, UserRole } from '../types';
import { 
  Settings, Camera, ShieldCheck, Crown, DollarSign, Wallet, 
  Disc, TrendingUp, Users, Loader2, QrCode, Copy, Check, 
  X, Building2, AtSign, AlignLeft, Trash2, Film, Music as MusicIcon,
  Headphones, Star
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const PIX_KEY_OFICIAL = "camposfunkoficial@gmail.com";

interface ProfileProps {
  user: User;
  onUpdate: (user: User) => void;
  playlist: Music[];
  videos: Video[];
  allUsers: User[];
  onToggleFollow: (id: string) => void;
  onDeleteMusic: (id: string) => void;
  onDeleteVideo: (id: string) => void;
}

const Profile: React.FC<ProfileProps> = ({ 
  user, onUpdate, playlist, videos, allUsers, 
  onDeleteMusic, onDeleteVideo 
}) => {
  const navigate = useNavigate();
  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username || '');
  const [teamName, setTeamName] = useState(user.teamName || '');
  const [bio, setBio] = useState(user.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || '');
  const [isSaved, setIsSaved] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentUserData = useMemo(() => allUsers.find(u => u.uid === user.uid) || user, [allUsers, user.uid]);

  // Lista de pessoas que seguem este usuário (Artistas ou Ouvintes)
  const myFollowers = useMemo(() => {
    return allUsers.filter(u => u.followingIds?.includes(user.uid));
  }, [allUsers, user.uid]);

  const artistMusics = playlist.filter(m => m.artistId === user.uid);
  const artistVideos = videos.filter(v => v.artistId === user.uid);
  const totalPlays = artistMusics.reduce((acc, curr) => acc + curr.plays, 0);
  const estimatedEarnings = totalPlays * 0.02;

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate({
      ...user,
      name,
      username: user.role === UserRole.ARTIST ? (username.startsWith('@') ? username : `@${username}`) : undefined,
      teamName,
      bio,
      avatarUrl
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 pb-48">
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-8">
          
          {/* Painel de Monetização PRIVADO */}
          {(user.isPro || user.isEuropaProducoes) && user.role === UserRole.ARTIST && (
            <div className="bg-gradient-to-br from-zinc-900 to-black border border-yellow-500/20 p-8 rounded-[40px] shadow-2xl relative overflow-hidden">
              <div className="relative z-10">
                <p className="text-[10px] font-black text-yellow-500 uppercase tracking-widest mb-4">Seu Painel de Ganhos Privado</p>
                <h2 className="text-5xl font-black text-white italic tracking-tighter">R$ {estimatedEarnings.toFixed(2).replace('.', ',')}</h2>
                <div className="mt-6 pt-6 border-t border-zinc-800 flex items-center justify-between">
                  <div>
                    <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Plays Acumulados</p>
                    <p className="text-xl font-black text-white">{totalPlays.toLocaleString()}</p>
                  </div>
                  <button className="bg-white text-black px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-yellow-500 transition-colors">SAQUE PIX</button>
                </div>
              </div>
            </div>
          )}

          {!user.isPro && !user.isEuropaProducoes && (
            <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-[40px] text-center">
              <h3 className="text-2xl font-black text-white uppercase italic mb-2">QUER <span className="text-yellow-500">MONETIZAR</span>?</h3>
              <p className="text-zinc-500 text-xs font-bold uppercase mb-6">Seja verificado e ganhe R$ 0,02 por cada play no seu som.</p>
              <button onClick={() => setShowPayment(true)} className="w-full bg-yellow-500 text-black py-4 rounded-2xl font-black uppercase text-xs">ATIVAR MONETIZAÇÃO - R$ 4,00</button>
            </div>
          )}

          {showPayment && (
            <div className="bg-zinc-950 border border-yellow-500 p-8 rounded-[40px] space-y-6 animate-in zoom-in-95 duration-300">
              <div className="flex justify-between items-center">
                <h4 className="text-white font-black uppercase">Pagamento Único</h4>
                <X onClick={() => setShowPayment(false)} className="text-zinc-500 cursor-pointer" />
              </div>
              <div className="bg-white p-6 rounded-3xl flex justify-center"><QrCode size={150} className="text-black" /></div>
              <p className="text-center text-[10px] text-zinc-500 font-black uppercase">{PIX_KEY_OFICIAL}</p>
              <button className="w-full bg-yellow-500 text-black py-4 rounded-2xl font-black uppercase text-xs" onClick={() => { onUpdate({...user, isPro: true, verified: true}); setShowPayment(false); }}>CONFIRMAR</button>
            </div>
          )}

          {/* LISTA DE SEGUIDORES (MINHA TROPA) */}
          <div className="bg-zinc-900/50 border border-zinc-800 p-8 rounded-[40px] shadow-xl">
             <div className="flex items-center justify-between mb-6">
                <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                  <Users size={16} className="text-yellow-500" /> MINHA TROPA ({myFollowers.length})
                </h3>
             </div>
             {myFollowers.length > 0 ? (
               <div className="flex flex-wrap gap-4">
                 {myFollowers.map(follower => (
                   <div 
                    key={follower.uid} 
                    onClick={() => navigate(`/user/${follower.uid}`)}
                    className={`flex flex-col items-center gap-2 p-3 rounded-3xl border border-zinc-800 hover:border-yellow-500/50 transition-all cursor-pointer bg-zinc-950/40 w-24 group`}
                   >
                     <div className="relative w-12 h-12">
                       <img src={follower.avatarUrl || `https://picsum.photos/seed/${follower.uid}/100`} className="w-full h-full rounded-full object-cover border border-zinc-800" />
                       <div className={`absolute -bottom-1 -right-1 p-0.5 rounded-full border-2 border-zinc-950 ${follower.role === UserRole.ARTIST ? 'bg-yellow-500 text-black' : 'bg-zinc-600 text-white'}`}>
                         {follower.role === UserRole.ARTIST ? <Star size={8} fill="currentColor" /> : <Headphones size={8} />}
                       </div>
                     </div>
                     <span className="text-[8px] font-black text-white uppercase truncate w-full text-center group-hover:text-yellow-500">{follower.name.split(' ')[0]}</span>
                     <span className="text-[6px] font-black text-zinc-500 uppercase tracking-tighter">{follower.role === UserRole.ARTIST ? 'MC' : 'OUVINTE'}</span>
                   </div>
                 ))}
               </div>
             ) : (
               <p className="text-[10px] text-zinc-600 font-black uppercase text-center py-4 italic">Você ainda não tem seguidores. Comece a divulgar!</p>
             )}
          </div>

          <form onSubmit={handleUpdate} className="bg-zinc-900 border border-zinc-800 p-8 rounded-[40px] space-y-6 shadow-xl">
            <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2 mb-4">
              <Settings size={16} className="text-yellow-500" /> Configurações de Perfil
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest ml-1">Vulgo Artístico</label>
                <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-5 text-white font-black uppercase outline-none focus:ring-2 focus:ring-yellow-500" />
              </div>
              {user.role === UserRole.ARTIST && (
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest ml-1">Seu @Username</label>
                  <input value={username} onChange={e => setUsername(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-5 text-white font-black uppercase outline-none focus:ring-2 focus:ring-yellow-500" />
                </div>
              )}
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest ml-1">Biografia / História</label>
              <textarea 
                value={bio} 
                onChange={e => setBio(e.target.value)} 
                rows={4}
                placeholder="Conte sua trajetória para seus fãs..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-3xl p-5 text-white font-medium text-sm outline-none focus:ring-2 focus:ring-yellow-500 resize-none"
              />
            </div>

            <button className="w-full bg-white text-black py-5 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-yellow-500 transition-colors shadow-lg">
              {isSaved ? 'DADOS SALVOS COM SUCESSO!' : 'SALVAR ALTERAÇÕES'}
            </button>
          </form>

          {/* Gerenciar Conteúdo */}
          {user.role === UserRole.ARTIST && (
            <div className="space-y-8">
              <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-[40px] shadow-xl">
                <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2 mb-6">
                  <Disc size={16} className="text-yellow-500" /> Gerenciar Minhas Músicas
                </h3>
                {artistMusics.length > 0 ? (
                  <div className="space-y-3">
                    {artistMusics.map(m => (
                      <div key={m.id} className="flex items-center gap-4 bg-zinc-950 p-3 rounded-2xl border border-zinc-800 group">
                        <img src={m.coverUrl} className="w-12 h-12 rounded-lg object-cover" />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-black text-white uppercase truncate">{m.title}</h4>
                          <p className="text-[9px] text-zinc-500 font-bold uppercase">{m.plays} PLAYS</p>
                        </div>
                        <button 
                          onClick={(e) => { e.stopPropagation(); onDeleteMusic(m.id); }}
                          className="p-3 text-zinc-600 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[10px] text-zinc-600 font-black uppercase text-center py-6 italic">Você ainda não lançou nenhuma música.</p>
                )}
              </div>

              <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-[40px] shadow-xl">
                <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2 mb-6">
                  <Film size={16} className="text-yellow-500" /> Gerenciar Meus Vídeos
                </h3>
                {artistVideos.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3">
                    {artistVideos.map(v => (
                      <div key={v.id} className="relative aspect-[9/16] rounded-2xl overflow-hidden group">
                        <img src={v.thumbnailUrl} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent p-3 flex flex-col justify-end">
                           <h4 className="text-[9px] font-black text-white uppercase truncate mb-2">{v.title}</h4>
                           <button 
                             onClick={(e) => { e.stopPropagation(); onDeleteVideo(v.id); }}
                             className="w-full py-2 bg-red-600 text-white rounded-lg flex items-center justify-center gap-1.5 text-[8px] font-black uppercase hover:bg-red-700 transition-colors"
                           >
                             <Trash2 size={12} /> REMOVER
                           </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[10px] text-zinc-600 font-black uppercase text-center py-6 italic">Você ainda não postou nenhum vídeo.</p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="w-full lg:w-80">
          <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-[50px] text-center sticky top-8 shadow-2xl">
            <div onClick={() => fileInputRef.current?.click()} className="relative w-40 h-40 mx-auto mb-6 cursor-pointer group">
              <div className={`w-40 h-40 rounded-full overflow-hidden ring-8 ${user.isPro ? 'ring-yellow-500 shadow-xl shadow-yellow-500/10' : 'ring-zinc-950'}`}>
                <img src={avatarUrl || `https://picsum.photos/seed/${user.uid}/400`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              </div>
              <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><Camera className="text-white" /></div>
            </div>
            
            <h3 className="text-2xl font-black text-white uppercase italic truncate">{name}</h3>
            {user.verified && <div className="mt-2 text-yellow-500 flex items-center justify-center gap-1 text-[10px] font-black uppercase"><ShieldCheck size={14} fill="currentColor" /> Verificado</div>}
            
            <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-zinc-800">
              <div>
                <p className="text-[9px] font-black text-zinc-500 uppercase mb-1">Seguidores</p>
                <p className="text-2xl font-black text-white">{currentUserData.followersCount || 0}</p>
              </div>
              <div>
                <p className="text-[9px] font-black text-zinc-500 uppercase mb-1">Seguindo</p>
                <p className="text-2xl font-black text-white">{currentUserData.followingIds?.length || 0}</p>
              </div>
            </div>

            {bio && (
              <div className="mt-6 text-left p-4 bg-zinc-950/50 rounded-2xl border border-zinc-800">
                <p className="text-[8px] font-black text-zinc-600 uppercase tracking-widest mb-2 flex items-center gap-1"><AlignLeft size={10} /> Sua Bio:</p>
                <p className="text-[10px] text-zinc-400 italic line-clamp-3 leading-relaxed">{bio}</p>
              </div>
            )}
            
            <input type="file" ref={fileInputRef} className="hidden" onChange={e => {
              const file = e.target.files?.[0];
              if(file) {
                const r = new FileReader();
                r.onload = () => setAvatarUrl(r.result as string);
                r.readAsDataURL(file);
              }
            }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

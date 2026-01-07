
import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { 
  Mail, Lock, User as UserIcon, 
  Loader2, AlertCircle, CheckCircle2, ArrowRight, 
  UserPlus, Fingerprint, MailCheck, 
  ExternalLink, ShieldCheck, Zap, AtSign, Music, Users, Crown, Building2, Sparkles
} from 'lucide-react';
import Logo from '../components/Logo';

interface LoginProps {
  onLogin: (user: User) => void;
  allUsers: User[];
  logo?: string;
}

const Login: React.FC<LoginProps> = ({ onLogin, allUsers, logo }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMode, setSuccessMode] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [teamName, setTeamName] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.USER);
  const [isEuropaOfficial, setIsEuropaOfficial] = useState(false);

  const cleanEmail = email.toLowerCase().trim();
  const isValidEmail = email.includes('@') && email.includes('.');
  const knownUser = allUsers.find(u => u.email.toLowerCase() === cleanEmail);
  const isNewUser = isValidEmail && !knownUser;

  useEffect(() => {
    if (isNewUser && name && !username) {
      const suggestion = name.toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, '_')
        .replace(/[^\w]/g, '');
      setUsername(suggestion);
    }
  }, [name, isNewUser]);

  useEffect(() => {
    const isEuropa = teamName.toLowerCase().trim().includes('europa');
    setIsEuropaOfficial(isEuropa);
  }, [teamName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (isNewUser) {
      if (!name.trim()) {
        setError("Digite seu Vulgo Artístico.");
        setIsLoading(false);
        return;
      }
    }

    if (!password || password.length < 4) {
      setError("A senha deve ter no mínimo 4 caracteres.");
      setIsLoading(false);
      return;
    }

    setTimeout(() => {
      if (knownUser) {
        onLogin(knownUser);
      } else {
        const newUser: User = {
          uid: `u-${Math.random().toString(36).substr(2, 9)}`,
          name: name.trim(),
          username: role === UserRole.ARTIST ? (username.startsWith('@') ? username : `@${username}`) : undefined,
          email: cleanEmail,
          role: role,
          teamName: isEuropaOfficial ? 'Europa Produções' : teamName,
          approved: true,
          isActivated: true,
          avatarUrl: `https://picsum.photos/seed/${cleanEmail}/400`,
          verified: isEuropaOfficial, 
          isPro: isEuropaOfficial,    
          isMonetized: isEuropaOfficial,
          isEuropaProducoes: isEuropaOfficial,
          followingIds: [],
          followersCount: 0
        };
        setSuccessMode(true);
        setTimeout(() => onLogin(newUser), 1500);
      }
      setIsLoading(false);
    }, 1000);
  };

  if (successMode) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-zinc-900 border border-[#ff5500]/50 p-12 rounded-lg text-center shadow-2xl animate-in zoom-in-95 duration-500">
           <div className="w-20 h-20 bg-[#ff5500] rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl">
              <CheckCircle2 size={40} className="text-white" />
           </div>
           <h2 className="text-3xl font-black italic uppercase text-white tracking-tighter mb-4">Bem-vindo!</h2>
           <p className="text-zinc-500 font-bold text-xs uppercase tracking-widest leading-relaxed">Redirecionando para o feed oficial...</p>
           <Loader2 className="animate-spin text-[#ff5500] mx-auto mt-8" size={32} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-zinc-900/50 border border-white/5 p-10 rounded-xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-[#ff5500]" />
        
        <div className="text-center mb-10">
          <h2 className="text-3xl font-black tracking-tighter mb-2 uppercase italic text-white leading-none">
            {isNewUser ? 'Criar sua conta' : 'Entrar no baile'}
          </h2>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Rede exclusiva Campos Funk Oficial</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded text-red-500 text-[11px] font-bold uppercase flex items-center gap-3 animate-in shake duration-300">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Seu melhor e-mail</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#111] border border-white/5 rounded py-3.5 pl-12 pr-4 text-white focus:ring-1 focus:ring-[#ff5500] outline-none font-medium"
              />
            </div>
          </div>

          {isNewUser && (
            <div className="space-y-6 animate-in slide-in-from-top-4 duration-500">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Vulgo (Nome Artístico)</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#111] border border-white/5 rounded py-3.5 px-4 text-white focus:ring-1 focus:ring-[#ff5500] outline-none font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setRole(UserRole.USER)} className={`py-4 rounded text-[10px] font-black uppercase tracking-widest border transition-all ${role === UserRole.USER ? 'bg-white text-black border-white' : 'bg-[#111] text-zinc-500 border-white/5'}`}>
                   Ouvinte
                </button>
                <button type="button" onClick={() => setRole(UserRole.ARTIST)} className={`py-4 rounded text-[10px] font-black uppercase tracking-widest border transition-all ${role === UserRole.ARTIST ? 'bg-[#ff5500] text-white border-[#ff5500]' : 'bg-[#111] text-zinc-500 border-white/5'}`}>
                   Artista
                </button>
              </div>
            </div>
          )}

          <div className="space-y-1">
             <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Sua senha de acesso</label>
             <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#111] border border-white/5 rounded py-3.5 pl-12 pr-4 text-white focus:ring-1 focus:ring-[#ff5500] outline-none font-medium"
                />
              </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#ff5500] text-white font-black py-4 rounded shadow-xl hover:bg-[#ff6600] active:scale-[0.98] transition-all uppercase tracking-widest text-xs flex items-center justify-center gap-3"
          >
            {isLoading ? <Loader2 className="animate-spin" size={20} /> : (
              <>{isNewUser ? 'Criar minha conta agora' : 'Entrar na plataforma'} <ArrowRight size={18} /></>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;

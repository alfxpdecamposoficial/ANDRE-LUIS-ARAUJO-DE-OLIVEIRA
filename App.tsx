
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { User, Music, Video, AppState, UserRole } from './types';
import { MOCK_MUSICS, MOCK_USERS } from './services/mockData';
import { getAllItems, saveItem, deleteItem, initDB } from './services/db';
import Navbar from './components/Navbar';
import FloatingPlayer from './components/FloatingPlayer';
import Home from './pages/Home';
import Login from './pages/Login';
import Upload from './pages/Upload';
import Artists from './pages/Artists';
import Profile from './pages/Profile';
import UserDetail from './pages/UserDetail';
import VideosFeed from './pages/VideosFeed';

// Canal de comunicação para atualizar abas em tempo real
const syncChannel = new BroadcastChannel('campos_funk_global_sync');

const App: React.FC = () => {
  const [isDBReady, setIsDBReady] = useState(false);
  
  const [state, setState] = useState<AppState>({
    currentUser: null,
    currentMusic: null,
    isPlaying: false,
    playlist: [],
    videos: [],
    offlineLibrary: [],
    allUsers: [...MOCK_USERS],
    appLogo: undefined
  });

  // Escuta atualizações de outras abas
  useEffect(() => {
    syncChannel.onmessage = (event) => {
      const { type, data } = event.data;
      if (type === 'SYNC_STATE') {
        setState(prev => ({ 
          ...prev, 
          allUsers: data.allUsers || prev.allUsers,
          playlist: data.playlist || prev.playlist,
          videos: data.videos || prev.videos
        }));
      }
    };
  }, []);

  const broadcastState = (newState: Partial<AppState>) => {
    syncChannel.postMessage({ type: 'SYNC_STATE', data: newState });
  };

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        await initDB();
        const [localUsers, localPlaylist, localVideos] = await Promise.all([
          getAllItems<User>('users'),
          getAllItems<Music>('playlist'),
          getAllItems<Video>('videos')
        ]);

        const savedUserStr = localStorage.getItem('cf_user');
        
        // Mescla usuários: Mocks + Banco Local
        const mergedUsersMap = new Map<string, User>();
        MOCK_USERS.forEach(u => mergedUsersMap.set(u.uid, u));
        localUsers.forEach(u => mergedUsersMap.set(u.uid, u));
        const finalAllUsers = Array.from(mergedUsersMap.values());

        let currentUser: User | null = null;
        if (savedUserStr) {
          const parsed = JSON.parse(savedUserStr);
          // Busca a versão mais recente do usuário no banco
          currentUser = finalAllUsers.find(u => u.uid === parsed.uid) || parsed;
        }

        const finalPlaylist = [...MOCK_MUSICS, ...localPlaylist].sort((a,b) => b.id.localeCompare(a.id));

        setState(prev => ({
          ...prev,
          currentUser,
          playlist: finalPlaylist,
          videos: localVideos,
          allUsers: finalAllUsers
        }));
        setIsDBReady(true);
      } catch (e) {
        console.error("Erro ao carregar banco:", e);
        setIsDBReady(true);
      }
    };
    loadInitialData();
  }, []);

  const handleLogin = (user: User) => {
    saveItem('users', user);
    localStorage.setItem('cf_user', JSON.stringify(user));
    setState(prev => {
      const exists = prev.allUsers.some(u => u.uid === user.uid);
      const newAllUsers = exists 
        ? prev.allUsers.map(u => u.uid === user.uid ? user : u)
        : [...prev.allUsers, user];
      
      const newState = { ...prev, currentUser: user, allUsers: newAllUsers };
      broadcastState({ allUsers: newAllUsers });
      return newState;
    });
  };

  const handleToggleFollow = async (targetId: string) => {
    if (!state.currentUser || state.currentUser.uid === targetId) return;
    
    const isFollowing = state.currentUser.followingIds?.includes(targetId);
    
    // 1. Atualiza Usuário Atual (Quem segue)
    const updatedCurrentUser = {
      ...state.currentUser,
      followingIds: isFollowing 
        ? (state.currentUser.followingIds || []).filter(id => id !== targetId)
        : [...(state.currentUser.followingIds || []), targetId]
    };

    // 2. Atualiza Todos os Usuários e o Alvo (Quem recebe o seguidor)
    const updatedAllUsers = state.allUsers.map(user => {
      if (user.uid === targetId) {
        const count = user.followersCount || 0;
        const updatedTarget = { 
          ...user, 
          followersCount: isFollowing ? Math.max(0, count - 1) : count + 1 
        };
        saveItem('users', updatedTarget);
        return updatedTarget;
      }
      if (user.uid === state.currentUser?.uid) {
        saveItem('users', updatedCurrentUser);
        return updatedCurrentUser;
      }
      return user;
    });

    localStorage.setItem('cf_user', JSON.stringify(updatedCurrentUser));
    
    setState(prev => ({
      ...prev,
      currentUser: updatedCurrentUser,
      allUsers: updatedAllUsers
    }));

    broadcastState({ allUsers: updatedAllUsers });
  };

  const handleAddMusic = (m: Music) => {
    saveItem('playlist', m);
    setState(prev => {
      const newList = [m, ...prev.playlist];
      broadcastState({ playlist: newList });
      return { ...prev, playlist: newList };
    });
  };

  const handleAddVideo = (v: Video) => {
    saveItem('videos', v);
    setState(prev => {
      const newList = [v, ...prev.videos];
      broadcastState({ videos: newList });
      return { ...prev, videos: newList };
    });
  };

  const handleUpdateUser = (updatedUser: User) => {
    saveItem('users', updatedUser);
    localStorage.setItem('cf_user', JSON.stringify(updatedUser));
    setState(prev => {
      const newAllUsers = prev.allUsers.map(u => u.uid === updatedUser.uid ? updatedUser : u);
      broadcastState({ allUsers: newAllUsers });
      return { ...prev, currentUser: updatedUser, allUsers: newAllUsers };
    });
  };

  return (
    <Router>
      <div className="flex bg-dark min-h-screen text-white">
        <Navbar 
          user={state.currentUser} 
          onLogout={() => { localStorage.removeItem('cf_user'); setState(p => ({...p, currentUser: null})); }} 
        />
        <main className="flex-1 ml-20 md:ml-64 p-4 md:p-12 overflow-y-auto">
          {!isDBReady ? (
            <div className="flex items-center justify-center h-full">
               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#ff5500]"></div>
            </div>
          ) : (
            <Routes>
              <Route path="/" element={<Home currentUser={state.currentUser} musics={state.playlist} videos={state.videos} allUsers={state.allUsers} onPlay={(m) => setState(p => ({...p, currentMusic: m, isPlaying: true}))} onDownload={()=>{}} onShare={()=>{}} />} />
              <Route path="/artists" element={<Artists artists={state.allUsers.filter(u => u.role === UserRole.ARTIST)} currentUser={state.currentUser} onToggleFollow={handleToggleFollow} />} />
              <Route path="/user/:id" element={<UserDetail allUsers={state.allUsers} playlist={state.playlist} currentUser={state.currentUser} onPlay={m => setState(p => ({...p, currentMusic: m, isPlaying: true}))} onDownload={()=>{}} onToggleFollow={handleToggleFollow} />} />
              <Route path="/videos" element={<VideosFeed videos={state.videos} allUsers={state.allUsers} />} />
              <Route path="/login" element={state.currentUser ? <Navigate to="/" /> : <Login onLogin={handleLogin} allUsers={state.allUsers} />} />
              <Route path="/profile" element={state.currentUser ? <Profile user={state.currentUser} onUpdate={handleUpdateUser} playlist={state.playlist} videos={state.videos} allUsers={state.allUsers} onToggleFollow={handleToggleFollow} onDeleteMusic={()=>{}} onDeleteVideo={()=>{}} /> : <Navigate to="/login" />} />
              <Route path="/upload" element={state.currentUser?.role === UserRole.ARTIST ? <Upload user={state.currentUser} onUploadSuccess={handleAddMusic} onVideoSuccess={handleAddVideo} /> : <Navigate to="/login" />} />
            </Routes>
          )}
        </main>
        <FloatingPlayer 
          music={state.currentMusic} 
          isPlaying={state.isPlaying} 
          onTogglePlay={() => setState(p => ({...p, isPlaying: !p.isPlaying}))} 
          onDownload={()=>{}} 
          onTrackEnd={()=>{}}
          onShare={()=>{}}
        />
      </div>
    </Router>
  );
};

export default App;


export enum UserRole {
  ARTIST = 'artist',
  ADMIN = 'admin',
  USER = 'user'
}

export interface User {
  uid: string;
  name: string;
  username?: string;
  email: string;
  role: UserRole;
  bio?: string;
  instagram?: string;
  teamName?: string;
  approved: boolean;
  isActivated: boolean; 
  avatarUrl?: string;
  verified?: boolean;
  isPro?: boolean;
  isMonetized?: boolean;
  isEuropaProducoes?: boolean;
  followingIds?: string[];
  followersCount?: number;
}

export interface Music {
  id: string;
  title: string;
  artist: string;
  artistId: string;
  musicUrl: string;
  coverUrl: string;
  approved: boolean;
  createdAt: string;
  plays: number;
}

export interface Video {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  videoUrl: string;
  thumbnailUrl: string;
  createdAt: string;
  likes: number;
}

// Fixed: Added missing LiveSession interface required by LiveRoom.tsx
export interface LiveSession {
  id: string;
  artistId: string;
  artistName: string;
  title: string;
  viewers: number;
  thumbnailUrl?: string;
}

export interface AppState {
  currentUser: User | null;
  currentMusic: Music | null;
  isPlaying: boolean;
  playlist: Music[];
  videos: Video[];
  offlineLibrary: string[];
  allUsers: User[];
  appLogo?: string; // Novo: URL base64 do ícone oficial gerado pela IA
}

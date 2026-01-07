
import { Music, User, UserRole } from '../types';

export const MOCK_USERS: User[] = [
  {
    uid: 'admin-1',
    name: 'Admin Campos Funk',
    email: 'admin@camposfunk.com',
    role: UserRole.ADMIN,
    approved: true,
    isActivated: true, // Admin já vem ativado
    avatarUrl: 'https://picsum.photos/seed/admin/200',
    bio: 'Coordenação oficial da plataforma Campos Funk. Focado em revelar novos talentos da região.'
  }
];

export const MOCK_MUSICS: Music[] = [];

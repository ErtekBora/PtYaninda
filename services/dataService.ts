import { User, Session, SiteConfig, DirectMessage } from '../types';
import { MOCK_USERS, MOCK_SESSIONS, MOCK_MESSAGES } from '../constants';

// Configuration for the ASP.NET Core API
const API_BASE_URL = 'http://localhost:5000/api';

export const dataService = {
  // --- USERS ---
  
  initialize: async (): Promise<User[]> => {
    // In a real app, 'initialize' might check auth status
    return await dataService.getUsers();
  },

  getUsers: async (): Promise<User[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/users`);
      if (!response.ok) throw new Error('Network response was not ok');
      return await response.json();
    } catch (error) {
      console.warn("⚠️ BACKEND CONNECTION FAILED ⚠️");
      console.warn("To fix this, run the backend with: dotnet run --urls=\"http://localhost:5000\"");
      console.warn("Falling back to Demo Mode (Mock Data).");
      return MOCK_USERS;
    }
  },

  addUser: async (user: User): Promise<User[]> => {
    try {
        await fetch(`${API_BASE_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user)
        });
        return await dataService.getUsers();
    } catch (e) {
        console.warn("Backend API not available. Simulating add user locally.");
        const current = await dataService.getUsers();
        return [...current, user];
    }
  },

  updateUser: async (userId: string, updates: Partial<User>): Promise<User[]> => {
    try {
        await fetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
        });
        return await dataService.getUsers();
    } catch (e) {
        console.warn("Backend API not available. Simulating update user locally.");
        const current = await dataService.getUsers();
        return current.map(u => u.id === userId ? { ...u, ...updates } : u);
    }
  },

  deleteUser: async (userId: string): Promise<User[]> => {
    try {
        await fetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'DELETE'
        });
        return await dataService.getUsers();
    } catch (e) {
        console.warn("Backend API not available. Simulating delete user locally.");
        const current = await dataService.getUsers();
        return current.filter(u => u.id !== userId);
    }
  },

  // --- SESSIONS ---

  initializeSessions: async (): Promise<Session[]> => {
    return await dataService.getSessions();
  },

  getSessions: async (): Promise<Session[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/sessions`);
      if (!response.ok) throw new Error('Network response was not ok');
      return await response.json();
    } catch (error) {
       console.warn("Backend API not available. Falling back to mock sessions.");
       return MOCK_SESSIONS;
    }
  },

  addSession: async (session: Session): Promise<Session[]> => {
    try {
        await fetch(`${API_BASE_URL}/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(session)
        });
        return await dataService.getSessions();
    } catch (e) {
        console.warn("Backend API not available. Simulating add session locally.");
        const current = await dataService.getSessions();
        return [...current, session];
    }
  },

  updateSession: async (sessionId: string, updates: Partial<Session>): Promise<Session[]> => {
    try {
        await fetch(`${API_BASE_URL}/sessions/${sessionId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
        });
        return await dataService.getSessions();
    } catch (e) {
        console.warn("Backend API not available. Simulating update session locally.");
        const current = await dataService.getSessions();
        return current.map(s => s.id === sessionId ? { ...s, ...updates } : s);
    }
  },

  // --- MESSAGING ---

  getAllMessages: async (): Promise<DirectMessage[]> => {
    try {
        const response = await fetch(`${API_BASE_URL}/messages`);
        if (!response.ok) throw new Error('Network response was not ok');
        return await response.json();
    } catch {
        // Fallback checks local storage or mock
        const stored = localStorage.getItem('zenith_mock_messages');
        return stored ? JSON.parse(stored) : MOCK_MESSAGES;
    }
  },

  getMessagesBetween: async (userId1: string, userId2: string): Promise<DirectMessage[]> => {
      const all = await dataService.getAllMessages();
      return all.filter(m => 
        (m.senderId === userId1 && m.receiverId === userId2) ||
        (m.senderId === userId2 && m.receiverId === userId1)
      ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  },

  sendMessage: async (message: DirectMessage): Promise<DirectMessage> => {
    try {
        await fetch(`${API_BASE_URL}/messages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(message)
        });
        return message;
    } catch {
        const all = await dataService.getAllMessages();
        const updated = [...all, message];
        localStorage.setItem('zenith_mock_messages', JSON.stringify(updated));
        return message;
    }
  },

  // --- SITE CONFIG ---
  
  getSiteConfig: async (): Promise<SiteConfig> => {
    try {
        const response = await fetch(`${API_BASE_URL}/config`);
        if (!response.ok) throw new Error('err');
        return await response.json();
    } catch {
        return { siteName: 'Zenith' };
    }
  },

  updateSiteConfig: async (updates: Partial<SiteConfig>): Promise<SiteConfig> => {
    try {
        const response = await fetch(`${API_BASE_URL}/config`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates)
        });
        return await response.json();
    } catch {
        return { siteName: 'Zenith', ...updates };
    }
  },

  // --- AUTH SESSION ---

  saveSession: (userId: string) => {
    localStorage.setItem('zenith_active_session_id', userId);
  },

  clearSession: () => {
    localStorage.removeItem('zenith_active_session_id');
  },

  getSavedSessionId: (): string | null => {
    return localStorage.getItem('zenith_active_session_id');
  },

  // --- RESET ---
  
  resetDatabase: async () => {
    try {
        await fetch(`${API_BASE_URL}/reset`, { method: 'POST' });
    } catch (e) {
        console.warn("Backend API not available. Skipping server reset.");
    }
    localStorage.removeItem('zenith_active_session_id');
    localStorage.removeItem('zenith_mock_messages');
    window.location.reload();
  }
};
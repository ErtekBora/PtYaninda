/**
 * Mock Data Service - Simulates backend API with local data
 * This replaces real API calls for offline demo
 */

import { User, Session, DirectMessage, SiteConfig } from '../types';
import { MOCK_USERS, MOCK_SESSIONS } from '../constants';

// In-memory storage (resets on refresh)
let localUsers: User[] = [...MOCK_USERS];
let localSessions: Session[] = [...MOCK_SESSIONS];
let localMessages: DirectMessage[] = [];
let localConfig: SiteConfig = { siteName: 'PtYaninda' };

/**
 * Simulate network delay for realism
 */
const delay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

// ==================== USER MANAGEMENT ====================

export const getAllUsers = async (): Promise<User[]> => {
  await delay(400);
  return [...localUsers];
};

export const getUserById = async (id: string): Promise<User | null> => {
  await delay(200);
  return localUsers.find(u => u.id === id) || null;
};

export const addUser = async (user: User): Promise<User> => {
  await delay(500);
  localUsers.push(user);
  return user;
};

export const updateUser = async (userId: string, updates: Partial<User>): Promise<User> => {
  await delay(400);
  const index = localUsers.findIndex(u => u.id === userId);
  
  if (index === -1) {
    throw new Error(`User with ID ${userId} not found`);
  }

  localUsers[index] = { ...localUsers[index], ...updates };
  return localUsers[index];
};

export const deleteUser = async (userId: string): Promise<void> => {
  await delay(300);
  localUsers = localUsers.filter(u => u.id !== userId);
};

export const approveUser = async (userId: string): Promise<User> => {
  return updateUser(userId, { isApproved: true });
};

export const toggleUserStatus = async (userId: string): Promise<User> => {
  await delay(300);
  const user = localUsers.find(u => u.id === userId);
  
  if (!user) {
    throw new Error(`User with ID ${userId} not found`);
  }

  const newStatus = user.status === 'active' ? 'suspended' : 'active';
  return updateUser(userId, { status: newStatus });
};

// ==================== SESSION MANAGEMENT ====================

export const getAllSessions = async (): Promise<Session[]> => {
  await delay(350);
  return [...localSessions];
};

export const getSessionById = async (id: string): Promise<Session | null> => {
  await delay(200);
  return localSessions.find(s => s.id === id) || null;
};

export const addSession = async (session: Session): Promise<Session> => {
  await delay(500);
  localSessions.push(session);
  return session;
};

export const updateSession = async (
  sessionId: string, 
  updates: Partial<Session>
): Promise<Session> => {
  await delay(400);
  const index = localSessions.findIndex(s => s.id === sessionId);
  
  if (index === -1) {
    throw new Error(`Session with ID ${sessionId} not found`);
  }

  localSessions[index] = { ...localSessions[index], ...updates };
  return localSessions[index];
};

export const deleteSession = async (sessionId: string): Promise<void> => {
  await delay(300);
  localSessions = localSessions.filter(s => s.id !== sessionId);
};

// ==================== MESSAGING ====================

export const getMessages = async (
  userId1: string, 
  userId2: string
): Promise<DirectMessage[]> => {
  await delay(400);
  
  return localMessages.filter(msg => 
    (msg.senderId === userId1 && msg.receiverId === userId2) ||
    (msg.senderId === userId2 && msg.receiverId === userId1)
  ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
};

export const sendMessage = async (message: DirectMessage): Promise<void> => {
  await delay(300);
  localMessages.push(message);
};

export const markMessagesAsRead = async (
  currentUserId: string, 
  otherUserId: string
): Promise<void> => {
  await delay(200);
  
  localMessages = localMessages.map(msg => {
    if (msg.senderId === otherUserId && msg.receiverId === currentUserId) {
      return { ...msg, isRead: true };
    }
    return msg;
  });
};

// ==================== SITE CONFIG ====================

export const getSiteConfig = async (): Promise<SiteConfig> => {
  await delay(250);
  return { ...localConfig };
};

export const updateSiteConfig = async (updates: Partial<SiteConfig>): Promise<SiteConfig> => {
  await delay(400);
  localConfig = { ...localConfig, ...updates };
  return localConfig;
};

// ==================== AUTHENTICATION ====================

export const loginUser = async (email: string, password?: string): Promise<User | null> => {
  await delay(600);
  
  const user = localUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (!user) return null;
  
  // If password provided, check it
  if (password && user.password && user.password !== password) {
    return null;
  }
  
  if (user.status === 'suspended') {
    throw new Error('Account is suspended');
  }
  
  return user;
};

export const registerUser = async (userData: Omit<User, 'id'>): Promise<User> => {
  await delay(700);
  
  // Check if email already exists
  const existingUser = localUsers.find(
    u => u.email.toLowerCase() === userData.email.toLowerCase()
  );
  
  if (existingUser) {
    throw new Error('Email already registered');
  }
  
  const newUser: User = {
    ...userData,
    id: Date.now().toString(),
  };
  
  localUsers.push(newUser);
  return newUser;
};

// ==================== UTILITY FUNCTIONS ====================

/**
 * Get statistics for admin dashboard
 */
export const getDashboardStats = async () => {
  await delay(500);
  
  return {
    totalUsers: localUsers.length,
    activeExperts: localUsers.filter(u => u.role === 'EXPERT' && u.status === 'active').length,
    pendingApprovals: localUsers.filter(u => !u.isApproved).length,
    totalSessions: localSessions.length,
    upcomingSessions: localSessions.filter(s => s.status === 'upcoming').length,
    completedSessions: localSessions.filter(s => s.status === 'completed').length,
  };
};

/**
 * Reset all data to initial state (for testing)
 */
export const resetAllData = () => {
  localUsers = [...MOCK_USERS];
  localSessions = [...MOCK_SESSIONS];
  localMessages = [];
  localConfig = { siteName: 'PtYaninda' };
};

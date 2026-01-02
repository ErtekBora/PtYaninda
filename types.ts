
export enum UserRole {
  ADMIN = 'ADMIN',
  EXPERT = 'EXPERT',
  CLIENT = 'CLIENT',
  GUEST = 'GUEST'
}

export enum ExpertiseType {
  PERSONAL_TRAINER = 'PERSONAL_TRAINER',
  DIETITIAN = 'DIETITIAN',
  PSYCHOLOGIST = 'PSYCHOLOGIST'
}

export interface ServicePackage {
  id: string;
  title: string;
  price: number;
  description: string;
  features: string[];
  isPopular?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  avatarUrl: string;
  isApproved: boolean; 
  status: 'active' | 'suspended';
  blockedUserIds: string[];
  expertise?: ExpertiseType; 
  specialization?: string; 
  bio?: string;
  yearsOfExperience?: number;
  rating?: number;
  reviewCount?: number;
  certificates?: string[];
  packages?: ServicePackage[];
}

export interface Session {
  id: string;
  coachId: string;
  memberId: string;
  coachName: string;
  memberName: string;
  date: string;
  topic: string;
  status: 'pending' | 'upcoming' | 'completed' | 'cancelled';
}

export interface Metric {
  label: string;
  value: string | number;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
}

export interface SiteConfig {
  backgroundImage?: string;
  siteName: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string;
  isRead: boolean;
}
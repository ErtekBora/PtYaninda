
import { User, UserRole, Session, ExpertiseType, ServicePackage, DirectMessage } from './types';

const DEFAULT_PACKAGES: ServicePackage[] = [
  {
    id: 'pkg_1',
    title: 'Tek Seans',
    price: 500,
    description: 'Hızlı bir başlangıç veya durum değerlendirmesi için ideal.',
    features: ['45 Dakika Görüntülü Görüşme', 'Durum Analizi', 'Yol Haritası Önerisi'],
    isPopular: false
  },
  {
    id: 'pkg_2',
    title: '4 Haftalık Plan',
    price: 1800,
    description: 'Düzenli takip ve motivasyon arayanlar için.',
    features: ['Haftalık 45 Dk Görüşme', 'Kişiye Özel Antrenman/Beslenme Planı', 'Haftaiçi WhatsApp Desteği', 'Gelişim Raporu'],
    isPopular: true
  },
  {
    id: 'pkg_3',
    title: '12 Haftalık Değişim',
    price: 5000,
    description: 'Kalıcı sonuçlar ve tam kapsamlı koçluk deneyimi.',
    features: ['Toplam 12 Görüşme', 'Sınırsız Soru-Cevap', 'Detaylı Vücut Analizi Takibi', 'Revize Edilebilir Programlar', 'Öncelikli Randevu'],
    isPopular: false
  }
];

export const MOCK_USERS: User[] = [
  {
    id: '1',
    name: 'Sarah Yönetici',
    email: 'sarah@ptyaninda.com',
    password: 'password123',
    role: UserRole.ADMIN,
    avatarUrl: 'https://ui-avatars.com/api/?name=Sarah+Y&background=0D8ABC&color=fff',
    isApproved: true,
    status: 'active',
    blockedUserIds: []
  },
  {
    id: '2',
    name: 'Michael (PT)',
    email: 'michael@ptyaninda.com',
    password: 'password123',
    role: UserRole.EXPERT,
    avatarUrl: 'https://ui-avatars.com/api/?name=Michael+PT&background=random',
    isApproved: true,
    status: 'active',
    blockedUserIds: [],
    expertise: ExpertiseType.PERSONAL_TRAINER,
    specialization: 'Vücut Geliştirme & Hipertrofi',
    bio: '10 yılı aşkın süredir profesyonel vücut geliştirme ile ilgileniyorum. IFBB sertifikalı antrenör olarak, yüzlerce danışanın fiziksel dönüşümüne şahitlik ettim.',
    yearsOfExperience: 12,
    rating: 4.9,
    reviewCount: 142,
    certificates: ['IFBB Pro Trainer', 'Advanced Nutrition L3'],
    packages: DEFAULT_PACKAGES
  },
  {
    id: '3',
    name: 'Elena (Diyet)',
    email: 'elena@ptyaninda.com',
    password: 'password123',
    role: UserRole.EXPERT,
    avatarUrl: 'https://ui-avatars.com/api/?name=Elena+D&background=random',
    isApproved: false,
    status: 'active',
    blockedUserIds: [],
    expertise: ExpertiseType.DIETITIAN,
    specialization: 'Klinik Beslenme',
    packages: DEFAULT_PACKAGES
  },
  {
    id: '4',
    name: 'John Müşteri',
    email: 'john@gmail.com',
    password: 'password123',
    role: UserRole.CLIENT,
    avatarUrl: 'https://ui-avatars.com/api/?name=John+M&background=random',
    isApproved: true,
    status: 'active',
    blockedUserIds: []
  },
  {
    id: '5',
    name: 'Alice Müşteri',
    email: 'alice@gmail.com',
    password: 'password123',
    role: UserRole.CLIENT,
    avatarUrl: 'https://ui-avatars.com/api/?name=Alice+M&background=random',
    isApproved: true,
    status: 'active',
    blockedUserIds: []
  }
];

export const MOCK_SESSIONS: Session[] = [
  {
    id: 's1',
    coachId: '2',
    memberId: '4',
    coachName: 'Michael (PT)',
    memberName: 'John Müşteri',
    date: '2024-10-25T14:00:00',
    topic: 'Kuvvet Antrenmanı',
    status: 'upcoming',
  }
];

export const MOCK_MESSAGES: DirectMessage[] = [
  {
    id: 'm1',
    senderId: '4', // John
    receiverId: '2', // Michael
    content: 'Merhaba hocam, yarınki antrenman öncesi sormam gereken bir şey var.',
    timestamp: '2024-10-24T18:30:00',
    isRead: true
  },
  {
    id: 'm2',
    senderId: '2', // Michael
    receiverId: '4', // John
    content: 'Tabii John, dinliyorum. Sorun nedir?',
    timestamp: '2024-10-24T18:35:00',
    isRead: true
  },
  {
    id: 'm3',
    senderId: '4', // John
    receiverId: '2', // Michael
    content: 'Beslenme programındaki karbonhidrat miktarını biraz artırsam sorun olur mu? Enerjim düşük hissediyorum.',
    timestamp: '2024-10-24T18:36:00',
    isRead: false
  }
];
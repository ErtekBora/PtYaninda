import React, { useState, useRef } from 'react';
import { User, UserRole, ExpertiseType, SiteConfig } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { 
  CheckCircle, 
  ShieldAlert, 
  Trash2, 
  Ban, 
  PlayCircle, 
  Search, 
  Edit3, 
  UserPlus, 
  X, 
  Users, 
  Dumbbell, 
  User as UserIcon,
  Filter,
  Image as ImageIcon,
  Upload,
  RefreshCw
} from 'lucide-react';
import { dataService } from '../services/dataService';

interface AdminDashboardProps {
    users: User[];
    onApproveUser: (userId: string) => void;
    onDeleteUser: (userId: string) => void;
    onToggleStatus: (userId: string) => void;
    onUpdateUser: (userId: string, updates: Partial<User>) => void;
    onCreateUser: (user: User) => void;
    onUpdateSiteConfig: (config: Partial<SiteConfig>) => void;
    siteConfig: SiteConfig;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
    users, onApproveUser, onDeleteUser, onToggleStatus, onUpdateUser, onCreateUser, onUpdateSiteConfig, siteConfig
}) => {
  const [activeTab, setActiveTab] = useState<'pending' | 'all' | 'branding'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalUsers = users.length;
  const experts = users.filter(u => u.role === UserRole.EXPERT);
  const pendingExperts = experts.filter(u => !u.isApproved);
  const activeExpertsCount = experts.filter(u => u.isApproved && u.status === 'active').length;
  const clientsCount = users.filter(u => u.role === UserRole.CLIENT).length;
  
  const filteredUsers = users.filter(u => {
      const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            u.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
      return matchesSearch && matchesRole;
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            onUpdateSiteConfig({ backgroundImage: reader.result as string });
        };
        reader.readAsDataURL(file);
    }
  };

  const handleDelete = (userId: string) => {
      if(window.confirm('BU KULLANICIYI SİLMEK İSTEDİĞİNİZE EMİN MİSİNİZ? Bu işlem geri alınamaz ve tüm randevuları silinecektir.')) {
          onDeleteUser(userId);
      }
  };

  const UserFormModal = ({ user, onClose, isNew }: { user?: Partial<User>, onClose: () => void, isNew?: boolean }) => {
      const [name, setName] = useState(user?.name || '');
      const [email, setEmail] = useState(user?.email || '');
      const [role, setRole] = useState<UserRole>(user?.role || UserRole.CLIENT);
      const [expertise, setExpertise] = useState<ExpertiseType>(user?.expertise || ExpertiseType.PERSONAL_TRAINER);

      const handleSubmit = (e: React.FormEvent) => {
          e.preventDefault();
          if (isNew) {
              const newUser: User = {
                  id: Date.now().toString(),
                  name,
                  email,
                  role,
                  expertise: role === UserRole.EXPERT ? expertise : undefined,
                  avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`,
                  isApproved: true,
                  status: 'active',
                  blockedUserIds: []
              };
              onCreateUser(newUser);
          } else if (user?.id) {
              onUpdateUser(user.id, { 
                  name, 
                  email, 
                  role, 
                  expertise: role === UserRole.EXPERT ? expertise : undefined 
              });
          }
          onClose();
      };

      return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
                  <div className="bg-indigo-600 p-6 flex justify-between items-center text-white">
                      <h3 className="text-xl font-bold">{isNew ? 'Yeni Kullanıcı Oluştur' : 'Kullanıcı Bilgilerini Güncelle'}</h3>
                      <button onClick={onClose} className="hover:rotate-90 transition-transform"><X className="w-6 h-6" /></button>
                  </div>
                  <form onSubmit={handleSubmit} className="p-6 space-y-4">
                      <div>
                          <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Ad Soyad</label>
                          <input required value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white transition-all text-sm" />
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">E-posta</label>
                          <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white transition-all text-sm" />
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Kullanıcı Rolü</label>
                          <select value={role} onChange={e => setRole(e.target.value as UserRole)} className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white transition-all text-sm">
                              <option value={UserRole.CLIENT}>Üye (Client)</option>
                              <option value={UserRole.EXPERT}>Uzman (Coach)</option>
                              <option value={UserRole.ADMIN}>Yönetici (Admin)</option>
                          </select>
                      </div>
                      {role === UserRole.EXPERT && (
                          <div>
                              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Uzmanlık Alanı</label>
                              <select value={expertise} onChange={e => setExpertise(e.target.value as ExpertiseType)} className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white transition-all text-sm">
                                  <option value={ExpertiseType.PERSONAL_TRAINER}>Kişisel Antrenör</option>
                                  <option value={ExpertiseType.DIETITIAN}>Diyetisyen</option>
                                  <option value={ExpertiseType.PSYCHOLOGIST}>Psikolog</option>
                              </select>
                          </div>
                      )}
                      <div className="pt-4 flex gap-3">
                          <button type="button" onClick={onClose} className="flex-1 py-3 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 rounded-xl text-sm font-bold hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors">İptal</button>
                          <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 transition-all">
                              {isNew ? 'Kullanıcıyı Kaydet' : 'Güncelle'}
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {editingUser && <UserFormModal user={editingUser} onClose={() => setEditingUser(null)} />}
      {isCreating && <UserFormModal isNew onClose={() => setIsCreating(false)} />}

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800 flex items-center gap-4">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-xl"><Users className="w-6 h-6" /></div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase">Toplam</p>
            <p className="text-2xl font-black text-gray-900 dark:text-white">{totalUsers}</p>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800 flex items-center gap-4">
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl"><Dumbbell className="w-6 h-6" /></div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase">Uzmanlar</p>
            <p className="text-2xl font-black text-blue-600 dark:text-blue-400">{activeExpertsCount}</p>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800 flex items-center gap-4">
          <div className="p-3 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-xl"><UserIcon className="w-6 h-6" /></div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase">Üyeler</p>
            <p className="text-2xl font-black text-green-600 dark:text-green-400">{clientsCount}</p>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800 flex items-center gap-4">
          <div className="p-3 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-xl"><ShieldAlert className="w-6 h-6" /></div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase">Onay Bekleyen</p>
            <p className="text-2xl font-black text-amber-500 dark:text-amber-400">{pendingExperts.length}</p>
          </div>
        </div>
      </div>

      {/* Tabs & Controls */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-gray-200 dark:border-slate-800">
          <div className="flex gap-6">
              <button 
                className={`pb-3 px-2 font-bold text-sm transition-all relative ${activeTab === 'all' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                onClick={() => setActiveTab('all')}
              >
                  Kullanıcı Yönetimi
                  {activeTab === 'all' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-600 dark:bg-indigo-400 rounded-t-full"></div>}
              </button>
              <button 
                className={`pb-3 px-2 font-bold text-sm transition-all relative ${activeTab === 'pending' ? 'text-amber-600 dark:text-amber-400' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                onClick={() => setActiveTab('pending')}
              >
                  Onay Bekleyenler ({pendingExperts.length})
                  {activeTab === 'pending' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-amber-600 dark:bg-amber-400 rounded-t-full"></div>}
              </button>
              <button 
                className={`pb-3 px-2 font-bold text-sm transition-all relative ${activeTab === 'branding' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                onClick={() => setActiveTab('branding')}
              >
                  Görünüm Ayarları
                  {activeTab === 'branding' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-600 dark:bg-indigo-400 rounded-t-full"></div>}
              </button>
          </div>
          <div className="flex items-center gap-3 mb-3">
              {activeTab !== 'branding' && (
                <button 
                  onClick={() => setIsCreating(true)}
                  className="px-5 py-2 bg-indigo-600 text-white text-sm font-bold rounded-xl flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 dark:shadow-none"
                >
                    <UserPlus className="w-4 h-4" />
                    Kullanıcı Ekle
                </button>
              )}
          </div>
      </div>

      {activeTab === 'branding' && (
          <div className="max-w-2xl mx-auto space-y-6">
              <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800">
                  <div className="flex items-center gap-3 mb-6">
                      <ImageIcon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                      <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase">Giriş Sayfası Görünümü</h3>
                  </div>
                  
                  <div className="space-y-6">
                      <div className="aspect-video w-full rounded-2xl bg-gray-50 dark:bg-slate-800 border-2 border-dashed border-gray-200 dark:border-slate-700 flex flex-col items-center justify-center overflow-hidden group relative">
                          {siteConfig.backgroundImage ? (
                              <>
                                <img src={siteConfig.backgroundImage} className="w-full h-full object-cover" alt="Background preview" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <button 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="px-6 py-2 bg-white text-indigo-600 rounded-xl font-bold text-sm flex items-center gap-2"
                                    >
                                        <RefreshCw className="w-4 h-4" /> Değiştir
                                    </button>
                                </div>
                              </>
                          ) : (
                              <div className="text-center p-8">
                                  <Upload className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                  <p className="text-gray-400 font-medium">Henüz bir görsel yüklenmedi</p>
                                  <button 
                                    onClick={() => fileInputRef.current?.click()}
                                    className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold text-sm"
                                  >
                                      Görsel Seç
                                  </button>
                              </div>
                          )}
                          <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handleImageUpload} 
                            className="hidden" 
                            accept="image/*" 
                          />
                      </div>

                      <div className="flex justify-between items-center pt-4">
                          <button 
                            onClick={() => onUpdateSiteConfig({ backgroundImage: undefined })}
                            className="text-sm text-red-500 font-bold hover:underline"
                          >
                              Varsayılana Sıfırla
                          </button>
                          <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 transition-all flex items-center gap-2"
                          >
                              <Upload className="w-4 h-4" /> Bilgisayardan Yükle
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {activeTab === 'pending' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800 overflow-hidden">
              <div className="p-6 border-b border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/50">
                <h3 className="text-lg font-black text-gray-900 dark:text-white flex items-center gap-2 uppercase tracking-tight">
                    <ShieldAlert className="w-5 h-5 text-amber-500" />
                    Uzman Onay Listesi
                </h3>
              </div>
              
              {pendingExperts.length === 0 ? (
                  <div className="p-12 text-center text-gray-400 italic">
                      Şu anda onay bekleyen yeni uzman kaydı bulunmuyor.
                  </div>
              ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                    <thead className="text-xs text-gray-400 uppercase bg-gray-50 dark:bg-slate-800 font-black">
                        <tr>
                        <th className="px-6 py-4">Uzman</th>
                        <th className="px-6 py-4">Alan</th>
                        <th className="px-6 py-4">İletişim</th>
                        <th className="px-6 py-4 text-right">Aksiyon</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                        {pendingExperts.map(user => (
                        <tr key={user.id} className="bg-white dark:bg-slate-900 hover:bg-indigo-50/30 dark:hover:bg-slate-800 transition-colors">
                            <td className="px-6 py-4 font-bold text-gray-900 dark:text-white flex items-center gap-3">
                            <img src={user.avatarUrl} alt="" className="w-10 h-10 rounded-xl border-2 border-white dark:border-slate-700 shadow-sm" />
                            {user.name}
                            </td>
                            <td className="px-6 py-4">
                                <span className="bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 text-[10px] font-black uppercase px-2 py-1 rounded-lg border border-indigo-100 dark:border-indigo-800">
                                    {user.expertise?.replace('_', ' ')}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{user.email}</td>
                            <td className="px-6 py-4 text-right">
                                <button onClick={() => onApproveUser(user.id)} className="text-white bg-green-600 hover:bg-green-700 font-black rounded-xl text-[10px] uppercase px-4 py-2 inline-flex items-center gap-2 transition-all shadow-md shadow-green-100 dark:shadow-none">
                                    <CheckCircle className="w-4 h-4" /> Onayla
                                </button>
                            </td>
                        </tr>
                        ))}
                    </tbody>
                    </table>
                </div>
              )}
          </div>
      )}

      {activeTab === 'all' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800 overflow-hidden">
              {/* Table Filters */}
              <div className="p-6 border-b border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/50 flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="relative w-full md:w-80">
                      <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <input 
                          type="text" 
                          placeholder="İsim veya e-posta ile ara..." 
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white transition-all"
                      />
                  </div>
                  <div className="flex items-center gap-3 w-full md:w-auto">
                      <Filter className="w-4 h-4 text-gray-400" />
                      <select 
                        value={roleFilter} 
                        onChange={(e) => setRoleFilter(e.target.value as any)}
                        className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-bold focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white"
                      >
                          <option value="ALL">Tüm Roller</option>
                          <option value={UserRole.CLIENT}>Sadece Üyeler</option>
                          <option value={UserRole.EXPERT}>Sadece Uzmanlar</option>
                          <option value={UserRole.ADMIN}>Yöneticiler</option>
                      </select>
                  </div>
              </div>

              {/* User List Table */}
              <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                  <thead className="text-[10px] text-gray-400 uppercase bg-gray-50 dark:bg-slate-800 font-black tracking-widest">
                      <tr>
                      <th className="px-6 py-4">Kullanıcı</th>
                      <th className="px-6 py-4">Rol</th>
                      <th className="px-6 py-4">Durum</th>
                      <th className="px-6 py-4 text-right">İşlemler</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                      {filteredUsers.map(user => (
                      <tr key={user.id} className={`group transition-colors ${user.status === 'suspended' ? 'bg-red-50/30 dark:bg-red-900/10' : 'hover:bg-indigo-50/30 dark:hover:bg-slate-800 bg-white dark:bg-slate-900'}`}>
                          <td className="px-6 py-4 font-bold text-gray-900 dark:text-white flex items-center gap-3">
                            <img src={user.avatarUrl} alt="" className="w-10 h-10 rounded-xl border-2 border-white dark:border-slate-700 shadow-sm" />
                            <div>
                                <p className="leading-none">{user.name}</p>
                                <p className="text-[10px] text-gray-400 font-normal mt-1">{user.email}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                              <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-lg border ${
                                  user.role === UserRole.ADMIN ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 border-purple-100 dark:border-purple-900/30' :
                                  user.role === UserRole.EXPERT ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-100 dark:border-blue-900/30' :
                                  'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-100 dark:border-green-900/30'
                              }`}>
                                  {user.role}
                              </span>
                          </td>
                          <td className="px-6 py-4">
                              <span className={`flex items-center gap-1.5 text-[10px] font-black uppercase ${user.status === 'suspended' ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                                  <span className={`w-2 h-2 rounded-full ${user.status === 'suspended' ? 'bg-red-600 animate-pulse' : 'bg-green-600'}`}></span>
                                  {user.status === 'suspended' ? 'Dondurulmuş' : 'Aktif'}
                              </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                              <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button 
                                    onClick={() => setEditingUser(user)} 
                                    className="p-2 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-xl transition-all"
                                    title="Bilgileri Düzenle"
                                  >
                                      <Edit3 className="w-4 h-4" />
                                  </button>
                                  {user.role !== UserRole.ADMIN && (
                                      <>
                                          <button 
                                            onClick={() => onToggleStatus(user.id)} 
                                            className={`p-2 rounded-xl transition-all ${user.status === 'active' ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20' : 'text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20'}`}
                                            title={user.status === 'active' ? 'Hesabı Dondur' : 'Hesabı Aktifleştir'}
                                          >
                                              {user.status === 'active' ? <Ban className="w-4 h-4" /> : <PlayCircle className="w-4 h-4" />}
                                          </button>
                                          <button 
                                            onClick={() => handleDelete(user.id)} 
                                            className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
                                            title="Kullanıcıyı Tamamen Sil"
                                          >
                                              <Trash2 className="w-4 h-4" />
                                          </button>
                                      </>
                                  )}
                              </div>
                          </td>
                      </tr>
                      ))}
                      {filteredUsers.length === 0 && (
                          <tr>
                              <td colSpan={4} className="p-12 text-center text-gray-400 italic">
                                  Arama kriterlerine uygun kullanıcı bulunamadı.
                              </td>
                          </tr>
                      )}
                  </tbody>
                  </table>
              </div>
          </div>
      )}
    </div>
  );
};

export default AdminDashboard;
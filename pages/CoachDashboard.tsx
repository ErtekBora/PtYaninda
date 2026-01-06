import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, Lock, User, CheckCircle, Clock, XCircle, CheckSquare, Ban, X, Info, FileText, MessageSquare, Dumbbell, Package, Edit, Trash2, Plus, Crown, Save } from 'lucide-react';
import { User as UserType, Session, ServicePackage } from '../types';

interface ExpertDashboardProps {
    currentUser: UserType;
    sessions: Session[];
    onUpdateSessionStatus: (sessionId: string, status: Session['status']) => void;
    onBlockUser?: (blockedId: string) => void;
    onUpdateCoachProfile: (userId: string, updates: Partial<UserType>) => void;
}

const CoachDashboard: React.FC<ExpertDashboardProps> = ({ currentUser, sessions, onUpdateSessionStatus, onBlockUser, onUpdateCoachProfile }) => {
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [isEditingPackages, setIsEditingPackages] = useState(false);
  const [packageModalOpen, setPackageModalOpen] = useState(false);
  const [currentPackage, setCurrentPackage] = useState<Partial<ServicePackage>>({});
  
  const mySessions = sessions.filter(s => s.coachId === currentUser.id);
  const pendingSessions = mySessions.filter(s => s.status === 'pending');
  const upcomingSessions = mySessions.filter(s => s.status === 'upcoming');

  const handleBlock = (memberId: string) => {
      if(window.confirm("Bu üyeyi engellemek istediğinize emin misiniz?")) {
          if (onBlockUser) onBlockUser(memberId);
      }
  };

  const handleDeletePackage = (pkgId: string) => {
      if(window.confirm("Bu paketi silmek istediğinize emin misiniz?")) {
          const updatedPackages = (currentUser.packages || []).filter(p => p.id !== pkgId);
          onUpdateCoachProfile(currentUser.id, { packages: updatedPackages });
      }
  };

  const handleEditPackage = (pkg: ServicePackage) => {
      setCurrentPackage(pkg);
      setPackageModalOpen(true);
  };

  const handleAddPackage = () => {
      setCurrentPackage({
          title: '',
          price: 0,
          description: '',
          features: [],
          isPopular: false
      });
      setPackageModalOpen(true);
  };

  const handleSavePackage = (e: React.FormEvent) => {
      e.preventDefault();
      
      const featuresArray = Array.isArray(currentPackage.features) 
        ? currentPackage.features 
        : (currentPackage.features as unknown as string).split(',').map(s => s.trim()).filter(Boolean);

      const newPackage: ServicePackage = {
          id: currentPackage.id || Date.now().toString(),
          title: currentPackage.title || 'Yeni Paket',
          price: Number(currentPackage.price) || 0,
          description: currentPackage.description || '',
          features: featuresArray,
          isPopular: currentPackage.isPopular || false
      };

      const existingPackages = currentUser.packages || [];
      let updatedPackages;
      
      if (currentPackage.id) {
          updatedPackages = existingPackages.map(p => p.id === currentPackage.id ? newPackage : p);
      } else {
          updatedPackages = [...existingPackages, newPackage];
      }

      onUpdateCoachProfile(currentUser.id, { packages: updatedPackages });
      setPackageModalOpen(false);
  };

  // Approval Check
  if (!currentUser.isApproved) {
      return (
          <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-6 bg-slate-900/60 backdrop-blur-md rounded-xl border border-white/10 shadow-sm animate-fade-in">
              <div className="w-16 h-16 bg-amber-900/30 rounded-full flex items-center justify-center mb-6">
                  <Lock className="w-8 h-8 text-amber-500" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Hesabınız Onay Bekliyor</h2>
              <p className="text-slate-400 max-w-md mb-8">
                  Uzman hesabınız şu anda yönetici onayı beklemektedir. Onaylandığında danışanlarınızla görüşmeye başlayabilir ve takviminizi yönetebilirsiniz.
              </p>
              <div className="flex flex-col gap-3 w-full max-w-sm">
                  <div className="flex items-center gap-3 p-3 bg-black/20 rounded-lg text-left">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <div>
                          <p className="text-sm font-medium text-white">Kayıt Alındı</p>
                          <p className="text-xs text-slate-400">Bilgileriniz sisteme işlendi</p>
                      </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-blue-900/20 border border-blue-900/30 rounded-lg text-left">
                      <Clock className="w-5 h-5 text-blue-500" />
                      <div>
                          <p className="text-sm font-medium text-blue-300">Yönetici İncelemesi</p>
                          <p className="text-xs text-blue-400">Uzmanlığınız doğrulanıyor</p>
                      </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-black/20 rounded-lg text-left opacity-50">
                      <User className="w-5 h-5 text-slate-400" />
                      <div>
                          <p className="text-sm font-medium text-white">Hizmete Başla</p>
                          <p className="text-xs text-slate-400">Danışan kabul et</p>
                      </div>
                  </div>
              </div>
          </div>
      );
  }

  // Session Detail Modal
  const SessionDetailModal = ({ session, onClose }: { session: Session, onClose: () => void }) => {
      const modalContent = (
          // Z-INDEX: 99999 - Rendered in document.body via Portal, bypasses ALL stacking contexts
          // Click backdrop to close
          <div 
              className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in"
              style={{ zIndex: 99999 }}
              onClick={onClose}
          >
              {/* BACKGROUND: Solid bg-[#020617] for text readability */}
              {/* Stop propagation to prevent closing when clicking inside modal */}
              <div 
                  className="bg-[#020617] border border-white/10 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto relative animate-fade-in-up"
                  onClick={(e) => e.stopPropagation()}
              >
                  <div className="bg-indigo-600 p-6 text-white flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <Info className="w-6 h-6" />
                        <h3 className="text-xl font-bold">Randevu Detayları</h3>
                      </div>
                      <button 
                          type="button"
                          onClick={onClose} 
                          className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                      >
                          <X className="w-6 h-6" />
                      </button>
                  </div>
                  
                  <div className="p-6 space-y-6">
                      <div className="flex items-center gap-4 p-4 bg-black/20 rounded-xl border border-white/10">
                          <img 
                            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(session.memberName)}&background=random`} 
                            className="w-12 h-12 rounded-full border border-slate-700 shadow-sm"
                            alt=""
                          />
                          <div>
                              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Danışan</p>
                              <p className="text-lg font-bold text-white">{session.memberName}</p>
                          </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          <div className="p-4 bg-indigo-50/50 dark:bg-indigo-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800">
                              <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Tarih & Saat</p>
                              <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-300 font-bold">
                                  <Calendar className="w-4 h-4" />
                                  <span className="text-sm">
                                      {new Date(session.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                                  </span>
                              </div>
                          </div>
                          <div className="p-4 bg-blue-50/50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800">
                              <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Durum</p>
                              <div className="flex items-center gap-2 text-blue-900 dark:text-blue-300 font-bold">
                                  <div className={`w-2 h-2 rounded-full ${session.status === 'upcoming' ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                                  <span className="text-sm uppercase tracking-wide">
                                      {session.status === 'upcoming' ? 'Onaylı' : 'Bekliyor'}
                                  </span>
                              </div>
                          </div>
                      </div>

                      <div>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                              <MessageSquare className="w-4 h-4" />
                              Görüşme Konusu
                          </p>
                          <div className="p-4 bg-black/20 border border-white/10 rounded-xl text-slate-300 italic text-sm">
                              "{session.topic}"
                          </div>
                      </div>

                      <div>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                              <FileText className="w-4 h-4" />
                              Uzman Notları (Taslak)
                          </p>
                          <ul className="space-y-2">
                              <li className="flex items-center gap-2 text-xs text-slate-400">
                                  <CheckSquare className="w-3.5 h-3.5 text-indigo-500" />
                                  Oturum öncesi eski verileri kontrol et.
                              </li>
                              <li className="flex items-center gap-2 text-xs text-slate-400">
                                  <CheckSquare className="w-3.5 h-3.5 text-indigo-500" />
                                  Belirlenen hedeflere yönelik 3 kritik soru hazırla.
                              </li>
                          </ul>
                      </div>
                  </div>

                  <div className="p-6 pt-0 flex gap-3">
                      <button 
                        onClick={onClose}
                        className="flex-1 py-3 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 rounded-xl font-bold text-sm hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
                      >
                          Kapat
                      </button>
                      {session.status === 'pending' && (
                          <button 
                            onClick={() => {
                                onUpdateSessionStatus(session.id, 'upcoming');
                                onClose();
                            }}
                            className="flex-1 py-3 bg-green-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-green-100 dark:shadow-none hover:bg-green-700 transition-all"
                          >
                              Kabul Et
                          </button>
                      )}
                  </div>
              </div>
          </div>
      );
      
      // Render modal in document.body using Portal to bypass parent stacking contexts
      return createPortal(modalContent, document.body);
  };

  const PackageEditorModal = () => {
      const modalContent = (
          // Z-INDEX: 99999 - Rendered in document.body via Portal, bypasses ALL stacking contexts
          // Click backdrop to close
          <div 
              className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in"
              style={{ zIndex: 99999 }}
              onClick={() => setPackageModalOpen(false)}
          >
              {/* BACKGROUND: Solid bg-[#020617] for text readability */}
              {/* Stop propagation to prevent closing when clicking inside modal */}
              <div 
                  className="bg-[#020617] border border-white/10 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto relative animate-fade-in-up"
                  onClick={(e) => e.stopPropagation()}
              >
               <div className="bg-indigo-600 p-6 text-white flex justify-between items-center">
                  <h3 className="text-xl font-bold">{currentPackage.id ? 'Paketi Düzenle' : 'Yeni Paket Oluştur'}</h3>
                  <button 
                      type="button"
                      onClick={() => setPackageModalOpen(false)} 
                      className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                  >
                      <X className="w-6 h-6" />
                  </button>
              </div>
              <form onSubmit={handleSavePackage} className="p-6 space-y-4">
                  <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Paket Adı</label>
                      <input 
                        type="text" 
                        required 
                        value={currentPackage.title || ''} 
                        onChange={e => setCurrentPackage({...currentPackage, title: e.target.value})}
                        className="w-full px-4 py-2 border border-white/10 bg-slate-800 text-white rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                        placeholder="Örn: 4 Haftalık Başlangıç"
                      />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Fiyat (TL)</label>
                        <input 
                            type="number" 
                            required 
                            min="0"
                            value={currentPackage.price || ''} 
                            onChange={e => setCurrentPackage({...currentPackage, price: Number(e.target.value)})}
                            className="w-full px-4 py-2 border border-white/10 bg-slate-800 text-white rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                        />
                      </div>
                      <div className="flex items-center pt-6">
                          <label className="flex items-center cursor-pointer gap-2 select-none">
                              <input 
                                type="checkbox" 
                                checked={currentPackage.isPopular || false} 
                                onChange={e => setCurrentPackage({...currentPackage, isPopular: e.target.checked})}
                                className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
                              />
                              <span className="text-sm font-medium text-slate-300">Popüler Etiketi</span>
                          </label>
                      </div>
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Açıklama</label>
                      <textarea 
                        rows={2}
                        required 
                        value={currentPackage.description || ''} 
                        onChange={e => setCurrentPackage({...currentPackage, description: e.target.value})}
                        className="w-full px-4 py-2 border border-white/10 bg-slate-800 text-white rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                        placeholder="Paketin kısa bir özeti..."
                      />
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Özellikler (Virgülle ayırın)</label>
                      <textarea 
                        rows={3}
                        required 
                        value={Array.isArray(currentPackage.features) ? currentPackage.features.join(', ') : currentPackage.features || ''} 
                        onChange={e => setCurrentPackage({...currentPackage, features: e.target.value.split(',')})}
                        className="w-full px-4 py-2 border border-white/10 bg-slate-800 text-white rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                        placeholder="Örn: Haftalık Görüşme, WhatsApp Desteği, Beslenme Programı"
                      />
                      <p className="text-xs text-slate-400 mt-1">Her bir maddeyi virgül ile ayırarak yazınız.</p>
                  </div>
                  <div className="pt-4 flex gap-3">
                      <button type="button" onClick={() => setPackageModalOpen(false)} className="flex-1 py-3 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 rounded-xl font-bold text-sm">İptal</button>
                      <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-md hover:bg-indigo-700">Kaydet</button>
                  </div>
              </form>
          </div>
      </div>
      );
      
      // Render modal in document.body using Portal to bypass parent stacking contexts
      return createPortal(modalContent, document.body);
  };

  // Approved Expert View
  return (
    <>
      {/* MODALS - Render at root level OUTSIDE main content to avoid stacking context issues */}
      {selectedSession && <SessionDetailModal session={selectedSession} onClose={() => setSelectedSession(null)} />}
      {packageModalOpen && <PackageEditorModal />}

      <div className="space-y-6 animate-fade-in">
      <div className="bg-indigo-600 rounded-2xl p-8 text-white shadow-xl shadow-indigo-100 dark:shadow-none relative overflow-hidden">
          <div>
            <h2 className="text-2xl font-black mb-2 uppercase tracking-tight">Hoşgeldin, {currentUser.name}</h2>
            <p className="text-indigo-100 opacity-90 font-medium">
                {currentUser.expertise === 'PERSONAL_TRAINER' ? 'Kişisel Antrenör' : 
                currentUser.expertise === 'DIETITIAN' ? 'Diyetisyen' : 'Psikolog'} Paneli
            </p>
          </div>
          <div className="absolute top-0 right-0 p-8 opacity-10">
              <Dumbbell className="w-32 h-32" />
          </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sessions Section */}
        <div className="w-full md:w-2/3 space-y-6">
          
          {/* Pending Requests */}
          {pendingSessions.length > 0 && (
            <div className="bg-amber-50 dark:bg-amber-900/10 p-6 rounded-2xl shadow-sm border border-amber-100 dark:border-amber-900/30 animate-pulse-subtle">
                <h3 className="text-lg font-black text-amber-900 dark:text-amber-500 mb-4 flex items-center gap-2 uppercase tracking-tight">
                    <Clock className="w-5 h-5" />
                    Onay Bekleyen İstekler
                </h3>
                <div className="space-y-4">
                    {pendingSessions.map(session => (
                        <div key={session.id} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-amber-200 dark:border-amber-900/50 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:shadow-md transition-shadow">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <p className="font-bold text-gray-900 dark:text-white">{session.memberName}</p>
                                    <span className="text-[10px] font-black uppercase bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-lg">Yeni İstek</span>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1 line-clamp-1">Konu: {session.topic}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-500 flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    {new Date(session.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                            <div className="flex gap-2 w-full sm:w-auto">
                                <button 
                                    onClick={() => onUpdateSessionStatus(session.id, 'upcoming')}
                                    className="flex-1 sm:flex-none flex items-center justify-center gap-1 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 text-xs font-black uppercase transition-all shadow-md shadow-green-100 dark:shadow-none"
                                >
                                    Onayla
                                </button>
                                <button 
                                    onClick={() => setSelectedSession(session)}
                                    className="flex-1 sm:flex-none px-4 py-2 bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-700 rounded-xl hover:bg-white dark:hover:bg-slate-700 text-xs font-black uppercase transition-all"
                                >
                                    Detay
                                </button>
                                <button 
                                    onClick={() => handleBlock(session.memberId)}
                                    className="px-3 py-2 bg-red-50 dark:bg-red-900/20 text-red-400 border border-red-100 dark:border-red-900/30 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/40 hover:text-red-600 transition-all"
                                    title="Üyeyi Engelle"
                                >
                                    <Ban className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
          )}

          {/* Service Packages Management */}
          <div className="bg-slate-900/50 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/10">
             <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-black text-white flex items-center gap-2 uppercase tracking-tight">
                    <Package className="w-5 h-5 text-indigo-400" />
                    Hizmet Paketleri
                </h3>
                <button 
                    onClick={handleAddPackage}
                    className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-lg text-xs font-bold uppercase hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors flex items-center gap-1"
                >
                    <Plus className="w-3.5 h-3.5" /> Yeni Ekle
                </button>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(currentUser.packages || []).length === 0 ? (
                    <div className="col-span-full py-8 text-center text-slate-400 border border-dashed border-white/10 rounded-xl">
                        Henüz bir paket oluşturmadınız.
                    </div>
                ) : (
                    (currentUser.packages || []).map(pkg => (
                        <div key={pkg.id} className="p-4 bg-slate-900/50 backdrop-blur-md rounded-2xl border border-white/10 relative group hover:border-indigo-500/30 transition-all">
                            {pkg.isPopular && <Crown className="absolute -top-2 -right-2 w-5 h-5 text-amber-500 fill-amber-500 drop-shadow-sm" />}
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-white">{pkg.title}</h4>
                                <span className="font-black text-indigo-400">{pkg.price} TL</span>
                            </div>
                            <p className="text-xs text-slate-400 mb-3 line-clamp-2 h-8">{pkg.description}</p>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => handleEditPackage(pkg)}
                                    className="flex-1 py-1.5 bg-slate-800/50 border border-white/10 rounded-lg text-xs font-medium text-white hover:text-indigo-400 hover:border-indigo-500/50 transition-colors flex items-center justify-center gap-1"
                                >
                                    <Edit className="w-3 h-3" /> Düzenle
                                </button>
                                <button 
                                    onClick={() => handleDeletePackage(pkg.id)}
                                    className="px-2 py-1.5 bg-slate-800/50 border border-white/10 rounded-lg text-red-400 hover:text-red-500 hover:border-red-500/50 transition-colors"
                                >
                                    <Trash2 className="w-3 h-3" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
             </div>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/10">
            <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2 uppercase tracking-tight">
              <Calendar className="w-5 h-5 text-indigo-400" />
              Gelecek Randevularım
            </h3>
            <div className="space-y-4">
              {upcomingSessions.length === 0 ? (
                <div className="p-8 text-center border-2 border-dashed border-white/10 rounded-2xl">
                    <p className="text-slate-400 text-sm italic">Henüz onaylanmış yaklaşan randevunuz bulunmamaktadır.</p>
                </div>
              ) : (
                upcomingSessions.map(session => (
                  <div key={session.id} className="p-5 bg-slate-900/50 border border-white/10 rounded-xl hover:border-indigo-500/50 transition-all group flex justify-between items-center">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <img 
                                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(session.memberName)}&background=random`} 
                                className="w-8 h-8 rounded-full border border-slate-600 shadow-sm"
                                alt=""
                            />
                            <p className="font-bold text-white">{session.memberName}</p>
                        </div>
                        <p className="text-sm text-slate-400 mb-1 flex items-center gap-1.5 font-medium">
                            <Clock className="w-3.5 h-3.5" />
                            {new Date(session.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                        </p>
                        <p className="text-xs text-slate-500 line-clamp-1 font-medium">{session.topic}</p>
                    </div>
                    <button 
                        onClick={() => setSelectedSession(session)}
                        className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-indigo-400 border border-white/10 rounded-xl text-[10px] font-black uppercase transition-all shadow-sm"
                    >
                        Detaylar
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Quick Stats Sidebar */}
        <div className="w-full md:w-1/3 space-y-4">
            <div className="bg-slate-900/50 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/10 group hover:border-amber-500/50 transition-all">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Bekleyen İstek</p>
                <div className="flex items-end justify-between">
                    <p className="text-4xl font-black text-amber-400 group-hover:scale-110 transition-transform origin-left">{pendingSessions.length}</p>
                    <Clock className="w-8 h-8 text-amber-900/50" />
                </div>
            </div>
            <div className="bg-slate-900/50 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/10 group hover:border-indigo-500/50 transition-all">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Onaylı Oturum</p>
                <div className="flex items-end justify-between">
                    <p className="text-4xl font-black text-indigo-400 group-hover:scale-110 transition-transform origin-left">{upcomingSessions.length}</p>
                    <Calendar className="w-8 h-8 text-indigo-900/50" />
                </div>
            </div>
            <div className="bg-indigo-50 dark:bg-indigo-900/20 p-6 rounded-2xl border border-indigo-100 dark:border-indigo-900/30">
                <h4 className="font-bold text-indigo-900 dark:text-indigo-300 text-sm mb-2 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    İpucu
                </h4>
                <p className="text-xs text-indigo-700 dark:text-indigo-400 leading-relaxed">
                    Hizmet paketlerinizi düzenli olarak güncelleyerek danışanlarınızın ilgisini çekebilirsiniz. Paketlerinize "Popüler" etiketi eklemeyi unutmayın.
                </p>
            </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default CoachDashboard;
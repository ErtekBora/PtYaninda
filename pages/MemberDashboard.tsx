import React, { useState } from 'react';
import { User, Session, UserRole } from '../types';
import { Star, Clock, Filter, Search, CalendarPlus, X, Briefcase, Award, ThumbsUp, ChevronRight, Ban } from 'lucide-react';
import ReviewSection from '../components/ReviewSection';
import ServicePackageList from '../components/ServicePackageList';

interface MemberDashboardProps {
    currentUser: User;
    experts: User[];
    onBookSession: (session: Session) => void;
    onBlockExpert?: (expertId: string) => void;
}

const MemberDashboard: React.FC<MemberDashboardProps> = ({ currentUser, experts, onBookSession, onBlockExpert }) => {
  const activeExperts = experts.filter(u => u.isApproved);
  const [selectedExpert, setSelectedExpert] = useState<User | null>(null); // For booking
  const [viewingProfile, setViewingProfile] = useState<User | null>(null); // For profile modal
  const [topic, setTopic] = useState('');
  const [isBookingSuccess, setIsBookingSuccess] = useState(false);

  const isAdmin = currentUser.role === UserRole.ADMIN;

  const getExpertiseLabel = (type?: string) => {
      switch(type) {
          case 'PERSONAL_TRAINER': return 'Kişisel Antrenör';
          case 'DIETITIAN': return 'Diyetisyen';
          case 'PSYCHOLOGIST': return 'Psikolog';
          default: return 'Uzman';
      }
  };

  const handleBookClick = (expert: User) => {
      if (isAdmin) {
          alert("Yöneticiler randevu oluşturamaz. Lütfen bir müşteri hesabı ile giriş yapın.");
          return;
      }
      setViewingProfile(null); // Close profile if open
      setSelectedExpert(expert);
      setTopic('');
      setIsBookingSuccess(false);
  };

  const handleBlockClick = (expertId: string) => {
      if(window.confirm("Bu uzmanı engellemek istediğinize emin misiniz? Artık listelerde göremeyeceksiniz.")) {
          if (onBlockExpert) onBlockExpert(expertId);
          setViewingProfile(null);
          setSelectedExpert(null);
      }
  };

  const submitBooking = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedExpert) return;

      const newSession: Session = {
          id: Date.now().toString(),
          coachId: selectedExpert.id,
          memberId: currentUser.id,
          coachName: selectedExpert.name,
          memberName: currentUser.name,
          date: new Date(Date.now() + 86400000).toISOString(), // Default to tomorrow for demo
          topic: topic,
          status: 'pending'
      };

      onBookSession(newSession);
      setIsBookingSuccess(true);
      setTimeout(() => {
          setSelectedExpert(null);
          setIsBookingSuccess(false);
      }, 2000);
  };

  return (
    <div className="space-y-8 relative">
      
      {/* --- PROFILE MODAL --- */}
      {viewingProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden relative max-h-[90vh] overflow-y-auto">
            {/* Close Button */}
            <button 
                onClick={() => setViewingProfile(null)} 
                className="absolute top-4 right-4 z-10 p-2 bg-black/20 hover:bg-black/40 rounded-full text-white transition-colors"
            >
                <X className="w-5 h-5" />
            </button>
            
            {/* Header Image/Gradient */}
            <div className="h-32 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-800"></div>
            
            <div className="px-6 md:px-8 pb-8">
                {/* Avatar & Basic Info */}
                <div className="relative -mt-16 mb-6 flex flex-col sm:flex-row items-center sm:items-end gap-6 text-center sm:text-left">
                    <img 
                        src={viewingProfile.avatarUrl} 
                        alt={viewingProfile.name}
                        className="w-32 h-32 rounded-2xl border-4 border-white dark:border-slate-800 shadow-lg object-cover bg-white dark:bg-slate-800" 
                    />
                    <div className="flex-1 mb-2">
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{viewingProfile.name}</h2>
                        <div className="flex flex-wrap justify-center sm:justify-start items-center gap-2 mt-1">
                            <span className="text-indigo-600 dark:text-indigo-400 font-bold text-lg">
                                {getExpertiseLabel(viewingProfile.expertise)} 
                            </span>
                            {viewingProfile.specialization && (
                                <span className="bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded text-sm font-medium border border-indigo-100 dark:border-indigo-500/20">
                                    {viewingProfile.specialization}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Action Button */}
                {!isAdmin && (
                    <div className="mb-8 flex flex-col sm:flex-row gap-3">
                        <button 
                            onClick={() => handleBookClick(viewingProfile)} 
                            className="flex-1 px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none transition-all flex items-center justify-center gap-2"
                        >
                            <CalendarPlus className="w-5 h-5" />
                            Randevu Oluştur
                        </button>
                        <button
                            onClick={() => handleBlockClick(viewingProfile.id)}
                            className="px-4 py-3 bg-gray-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 font-medium rounded-xl border border-gray-200 dark:border-slate-700 transition-all flex items-center justify-center gap-2"
                            title="Kullanıcıyı Engelle"
                        >
                            <Ban className="w-5 h-5" />
                        </button>
                    </div>
                )}
                
                {isAdmin && (
                     <div className="mb-8 p-4 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-xl text-indigo-700 dark:text-indigo-300 text-sm font-medium">
                        Yönetici Görünümü: Uzman profilini inceliyorsunuz. Kayıtları ve detayları "Kontrol Paneli" üzerinden yönetebilirsiniz.
                    </div>
                )}

                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-4 border-y border-gray-100 dark:border-slate-800 py-6 mb-8">
                    <div className="text-center border-r border-gray-100 dark:border-slate-800 last:border-0">
                        <div className="flex items-center justify-center gap-1 text-2xl font-bold text-gray-900 dark:text-white">
                            {viewingProfile.rating || 5.0}
                            <Star className="w-5 h-5 text-amber-400 fill-current" />
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mt-1">Ortalama Puan</div>
                    </div>
                    <div className="text-center border-r border-gray-100 dark:border-slate-800 last:border-0">
                        <div className="flex items-center justify-center gap-1 text-2xl font-bold text-gray-900 dark:text-white">
                            {viewingProfile.reviewCount || 0}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mt-1">Değerlendirme</div>
                    </div>
                    <div className="text-center border-r border-gray-100 dark:border-slate-800 last:border-0">
                        <div className="flex items-center justify-center gap-1 text-2xl font-bold text-gray-900 dark:text-white">
                            {viewingProfile.yearsOfExperience || 1}+
                            <span className="text-sm font-normal text-gray-400 self-end mb-1">Yıl</span>
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mt-1">Tecrübe</div>
                    </div>
                </div>

                {/* Bio Section */}
                <div className="space-y-6">
                    <div>
                        <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-3 flex items-center gap-2">
                            <Briefcase className="w-5 h-5 text-indigo-500" />
                            Hakkında
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-sm md:text-base bg-gray-50 dark:bg-slate-800 p-4 rounded-xl border border-gray-100 dark:border-slate-700">
                            {viewingProfile.bio || "Bu uzman henüz detaylı bir biyografi eklemedi. Ancak alanında yetkin ve onaylanmış bir profesyoneldir."}
                        </p>
                    </div>

                    {/* Certificates (if any) */}
                    {viewingProfile.certificates && viewingProfile.certificates.length > 0 && (
                        <div>
                            <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-3 flex items-center gap-2">
                                <Award className="w-5 h-5 text-purple-500" />
                                Sertifikalar & Eğitimler
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {viewingProfile.certificates.map((cert, index) => (
                                    <div key={index} className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg text-sm text-gray-700 dark:text-gray-300 shadow-sm">
                                        <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                                        {cert}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Service Package List */}
                    <ServicePackageList packages={viewingProfile.packages} />

                    {/* Review Section Integration */}
                    <ReviewSection expertId={viewingProfile.id} currentUser={currentUser} />
                </div>
            </div>
            </div>
        </div>
      )}


      {/* --- BOOKING MODAL --- */}
      {selectedExpert && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md overflow-hidden relative animate-fade-in-up">
                  {isBookingSuccess ? (
                      <div className="p-12 text-center">
                          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                              <CalendarPlus className="w-8 h-8" />
                          </div>
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Talep Gönderildi!</h3>
                          <p className="text-gray-500 dark:text-gray-400">
                              Randevu talebiniz {selectedExpert.name} kullanıcısına iletildi. Onaylandığında bildirim alacaksınız.
                          </p>
                      </div>
                  ) : (
                    <>
                        <div className="bg-indigo-600 p-6 text-white">
                            <button 
                                onClick={() => setSelectedExpert(null)}
                                className="absolute top-4 right-4 text-white/70 hover:text-white"
                            >
                                <X className="w-6 h-6" />
                            </button>
                            <h3 className="text-xl font-bold">Randevu Talep Et</h3>
                            <p className="text-indigo-100 text-sm mt-1">{selectedExpert.name} ile görüşme planla</p>
                        </div>
                        <form onSubmit={submitBooking} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Görüşme Konusu / Hedefiniz</label>
                                <textarea 
                                    required
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent min-h-[100px] text-sm"
                                    placeholder="Örn: Haftalık beslenme planımı gözden geçirmek istiyorum..."
                                />
                            </div>
                            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg flex items-start gap-3 text-sm text-blue-700 dark:text-blue-300">
                                <Clock className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                <p>Demo modunda randevular otomatik olarak yarın için oluşturulur. Uzman onayladığında kesinleşir.</p>
                            </div>
                            <div className="pt-2">
                                <button 
                                    type="submit"
                                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition-colors shadow-md"
                                >
                                    Talebi Gönder
                                </button>
                            </div>
                        </form>
                    </>
                  )}
              </div>
          </div>
      )}

      {/* Progress Section */}
      <section className="bg-gradient-to-r from-indigo-900 to-indigo-700 rounded-2xl p-8 text-white shadow-lg relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
                <h2 className="text-2xl font-bold mb-2">
                    {isAdmin ? "Sistem Uzman Havuzu" : "Merhaba! Hedeflerine ulaşmaya hazır mısın?"}
                </h2>
                <p className="text-indigo-200">
                    {isAdmin ? "Tüm aktif ve onaylı uzmanların listesini buradan görebilirsiniz." : "Uzmanlarımızla görüşerek sağlıklı yaşam yolculuğunu hızlandır."}
                </p>
            </div>
            {!isAdmin && (
                <div className="flex gap-4">
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 min-w-[140px]">
                        <p className="text-xs text-indigo-200 uppercase tracking-wider mb-1">Sonraki Randevu</p>
                        <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            <span className="font-semibold">Yok</span>
                        </div>
                    </div>
                </div>
            )}
          </div>
        </section>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-xl border border-gray-100 dark:border-slate-800 shadow-sm transition-colors">
          <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Uzman veya hizmet ara..." 
                className="w-full pl-9 pr-4 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
              />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-slate-800 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700">
              <Filter className="w-4 h-4" />
              Filtrele
          </button>
      </div>
        
      {/* Experts List */}
      <section>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{isAdmin ? "Aktif Uzmanlar" : "Önerilen Uzmanlar"}</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeExperts.map(expert => (
              <div key={expert.id} className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-gray-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all shadow-sm hover:shadow-md group flex flex-col">
                <div className="flex items-start gap-4 mb-4">
                  <img src={expert.avatarUrl} alt={expert.name} className="w-16 h-16 rounded-full object-cover border-2 border-white dark:border-slate-700 shadow-sm" />
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors text-lg">{expert.name}</h3>
                    <div className="flex flex-col">
                        <span className="text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400 mt-1">
                            {getExpertiseLabel(expert.expertise)}
                        </span>
                        {expert.specialization && (
                            <span className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 flex items-center gap-1">
                                <Briefcase className="w-3 h-3" />
                                {expert.specialization}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-1 text-amber-400 text-sm mt-2">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="text-gray-700 dark:text-gray-300 font-medium">{expert.rating || '5.0'}</span>
                      <span className="text-gray-400 text-xs ml-1">({expert.reviewCount || 0} Değerlendirme)</span>
                    </div>
                  </div>
                </div>
                
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 flex-1 line-clamp-2">
                    {expert.bio 
                        ? expert.bio
                        : (expert.specialization 
                            ? `${expert.specialization} alanında profesyonel koçluk ve birebir takip.` 
                            : 'Kişiye özel programlar ve birebir takip ile hedeflerinize ulaşmanıza yardımcı oluyorum.')}
                </p>

                <div className="mt-auto pt-4 border-t border-gray-50 dark:border-slate-800 flex gap-3">
                    <button 
                        onClick={() => setViewingProfile(expert)}
                        className="flex-1 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors flex items-center justify-center gap-1"
                    >
                        Profil
                        <ChevronRight className="w-4 h-4" />
                    </button>
                    {!isAdmin && (
                        <button 
                            onClick={() => handleBookClick(expert)}
                            className="flex-1 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm"
                        >
                        Randevu Al
                        </button>
                    )}
                    {isAdmin && (
                        <div className="flex-1 py-2 text-[10px] font-black uppercase text-center text-gray-400 bg-gray-50 dark:bg-slate-800 rounded-lg border border-gray-100 dark:border-slate-700 flex items-center justify-center">
                            Onaylı Uzman
                        </div>
                    )}
                </div>
              </div>
            ))}
            
            {activeExperts.length === 0 && (
                <div className="col-span-full text-center py-12 text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-slate-900 rounded-xl border border-dashed border-gray-200 dark:border-slate-800">
                    Henüz onaylanmış uzman bulunmamaktadır.
                </div>
            )}
          </div>
        </section>
    </div>
  );
};

export default MemberDashboard;
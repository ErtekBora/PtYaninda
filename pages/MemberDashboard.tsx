import React, { useState } from 'react';
import { createPortal } from 'react-dom';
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
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null); // For package selection in booking
  const [bookingStep, setBookingStep] = useState<'packages' | 'details'>('packages'); // Booking flow step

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
      setSelectedPackageId(null);
      setBookingStep('packages'); // Start with package selection
  };

  const handleBlockClick = (expertId: string) => {
      if(window.confirm("Bu uzmanı engellemek istediğinize emin misiniz? Artık listelerde göremeyeceksiniz.")) {
          if (onBlockExpert) onBlockExpert(expertId);
          setViewingProfile(null);
          setSelectedExpert(null);
      }
  };

  const handleCloseBookingModal = () => {
      setSelectedExpert(null);
      setSelectedPackageId(null);
      setBookingStep('packages');
      setTopic('');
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
      {viewingProfile && createPortal(
        // Z-INDEX: 99999 - Rendered in document.body via Portal, bypasses ALL stacking contexts
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in" style={{ zIndex: 99999 }} onClick={() => setViewingProfile(null)}>
            {/* BACKGROUND: Solid bg-[#020617] for maximum text readability */}
            <div className="bg-[#020617] border border-white/10 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
            
            {/* Header - Fixed Top */}
            <div className="p-6 border-b border-white/10 bg-indigo-600 shrink-0 flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-white">{viewingProfile.name}</h2>
                    <p className="text-indigo-200 text-sm mt-1">{getExpertiseLabel(viewingProfile.expertise)}</p>
                </div>
                <button 
                    onClick={() => setViewingProfile(null)} 
                    className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>
            
            {/* Body - Scrollable */}
            <div className="flex-1 overflow-y-auto p-6 md:p-8">
                {/* Avatar & Basic Info */}
                <div className="flex flex-col items-center mb-8">
                    <img 
                        src={viewingProfile.avatarUrl} 
                        alt={viewingProfile.name}
                        className="w-32 h-32 rounded-2xl border-4 border-indigo-500 shadow-lg object-cover bg-slate-800 mb-4" 
                    />
                    <div className="text-center">
                        {viewingProfile.specialization && (
                            <span className="inline-block bg-indigo-500/10 text-indigo-300 px-3 py-1 rounded-full text-sm font-medium border border-indigo-500/20 mb-3">
                                {viewingProfile.specialization}
                            </span>
                        )}
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-4 border-y border-slate-800 py-6 mb-8">
                    <div className="text-center border-r border-slate-800 last:border-0">
                        <div className="flex items-center justify-center gap-1 text-2xl font-bold text-white">
                            {viewingProfile.rating || 5.0}
                            <Star className="w-5 h-5 text-amber-400 fill-current" />
                        </div>
                        <div className="text-xs text-gray-400 uppercase tracking-wide mt-1">Ortalama Puan</div>
                    </div>
                    <div className="text-center border-r border-slate-800 last:border-0">
                        <div className="flex items-center justify-center gap-1 text-2xl font-bold text-white">
                            {viewingProfile.reviewCount || 0}
                        </div>
                        <div className="text-xs text-gray-400 uppercase tracking-wide mt-1">Değerlendirme</div>
                    </div>
                    <div className="text-center border-r border-slate-800 last:border-0">
                        <div className="flex items-center justify-center gap-1 text-2xl font-bold text-white">
                            {viewingProfile.yearsOfExperience || 1}+
                            <span className="text-sm font-normal text-gray-400 self-end mb-1">Yıl</span>
                        </div>
                        <div className="text-xs text-gray-400 uppercase tracking-wide mt-1">Tecrübe</div>
                    </div>
                </div>

                {/* Bio Section */}
                <div className="space-y-6">
                    <div>
                        <h3 className="font-bold text-white text-lg mb-3 flex items-center gap-2">
                            <Briefcase className="w-5 h-5 text-indigo-500" />
                            Hakkında
                        </h3>
                        <p className="text-gray-300 leading-relaxed text-sm md:text-base bg-slate-800 p-4 rounded-xl border border-slate-700">
                            {viewingProfile.bio || "Bu uzman henüz detaylı bir biyografi eklemedi. Ancak alanında yetkin ve onaylanmış bir profesyoneldir."}
                        </p>
                    </div>

                    {/* Certificates (if any) */}
                    {viewingProfile.certificates && viewingProfile.certificates.length > 0 && (
                        <div>
                            <h3 className="font-bold text-white text-lg mb-3 flex items-center gap-2">
                                <Award className="w-5 h-5 text-purple-500" />
                                Sertifikalar & Eğitimler
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {viewingProfile.certificates.map((cert, index) => (
                                    <div key={index} className="flex items-center gap-2 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-gray-300 shadow-sm">
                                        <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                                        {cert}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Review Section Integration */}
                    <ReviewSection expertId={viewingProfile.id} currentUser={currentUser} />
                </div>
            </div>
            
            {/* Footer - Fixed Bottom */}
            <div className="p-6 border-t border-white/10 bg-[#020617] shrink-0">
                {!isAdmin ? (
                    <div className="flex gap-3">
                        <button
                            onClick={() => handleBlockClick(viewingProfile.id)}
                            className="px-4 py-3 bg-slate-800 hover:bg-red-900/20 text-gray-400 hover:text-red-400 font-medium rounded-xl border border-slate-700 transition-all flex items-center justify-center gap-2"
                            title="Kullanıcıyı Engelle"
                        >
                            <Ban className="w-4 h-4" />
                        </button>
                        <button 
                            onClick={() => handleBookClick(viewingProfile)} 
                            className="flex-1 px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                        >
                            <CalendarPlus className="w-5 h-5" />
                            Randevu Oluştur
                        </button>
                    </div>
                ) : (
                    <div className="p-4 bg-indigo-900/20 border border-indigo-800 rounded-xl text-indigo-300 text-sm font-medium text-center">
                        Yönetici Görünümü: Uzman profilini inceliyorsunuz.
                    </div>
                )}
            </div>
            </div>
        </div>,
        document.body
      )}


      {/* --- BOOKING MODAL --- */}
      {selectedExpert && createPortal(
          // Z-INDEX: 99999 - Rendered in document.body via Portal, bypasses ALL stacking contexts
          <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" style={{ zIndex: 99999 }} onClick={() => { setSelectedExpert(null); setBookingStep('packages'); setSelectedPackageId(null); }}>
              {/* BACKGROUND: Solid bg-[#020617] for text clarity */}
              <div className="bg-[#020617] border border-white/10 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col animate-fade-in-up" onClick={(e) => e.stopPropagation()}>
                  
                  {isBookingSuccess ? (
                      <div className="p-12 text-center">
                          <div className="w-16 h-16 bg-green-600/20 border border-green-500 text-green-400 rounded-full flex items-center justify-center mx-auto mb-4">
                              <CalendarPlus className="w-8 h-8" />
                          </div>
                          <h3 className="text-xl font-bold text-white mb-2">Talep Gönderildi!</h3>
                          <p className="text-slate-400">
                              Randevu talebiniz {selectedExpert.name} kullanıcısına iletildi. Onaylandığında bildirim alacaksınız.
                          </p>
                      </div>
                  ) : bookingStep === 'packages' ? (
                    <>
                        {/* Header - Fixed Top */}
                        <div className="p-6 border-b border-white/10 bg-slate-900 shrink-0 flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold text-white">Hizmet Paketi Seçin</h3>
                                <p className="text-slate-400 text-sm mt-1">{selectedExpert.name} ile çalışmak için bir paket seçin</p>
                            </div>
                            <button 
                                onClick={handleCloseBookingModal}
                                className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Body - Scrollable */}
                        <div className="flex-1 overflow-y-auto p-6">
                            {selectedExpert.packages && selectedExpert.packages.length > 0 ? (
                                <div className="space-y-4">
                                    {selectedExpert.packages.map((pkg) => {
                                        const isSelected = selectedPackageId === pkg.id;
                                        return (
                                            <div 
                                                key={pkg.id}
                                                onClick={() => setSelectedPackageId(pkg.id)}
                                                className={`
                                                    relative cursor-pointer rounded-xl p-5 border transition-all duration-300
                                                    ${isSelected 
                                                        ? 'bg-indigo-600/20 border-indigo-500 shadow-lg' 
                                                        : 'bg-slate-900/50 backdrop-blur-md border-white/10 hover:bg-slate-800/60 hover:border-white/20'}
                                                `}
                                            >
                                                {pkg.isPopular && (
                                                    <div className="absolute -top-2 -right-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[9px] font-bold uppercase tracking-wide px-2 py-1 rounded-full shadow-lg z-10">
                                                        Popüler
                                                    </div>
                                                )}
                                                <div className={`flex items-start justify-between gap-4 ${pkg.isPopular ? 'pt-3' : ''}`}>
                                                    <div className="flex-1">
                                                        <h4 className="font-bold text-lg text-white mb-1">{pkg.title}</h4>
                                                        <p className="text-xs text-slate-300 mb-3">{pkg.description}</p>
                                                        <div className="space-y-2">
                                                            {pkg.features.map((feature, idx) => (
                                                                <div key={idx} className="flex items-start gap-2 text-sm">
                                                                    <div className="w-1 h-1 rounded-full mt-1.5 flex-shrink-0 bg-indigo-400"></div>
                                                                    <span className="text-xs text-white">{feature}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="text-2xl font-black text-white">{pkg.price}</div>
                                                        <div className="text-xs text-slate-300">TL</div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="text-center py-12 text-slate-400">
                                    Bu uzman henüz hizmet paketlerini listelememiş. Lütfen doğrudan randevu detaylarına geçin.
                                </div>
                            )}
                        </div>

                        {/* Footer - Fixed Bottom - Package Selection */}
                        <div className="p-6 border-t border-white/10 bg-[#020617] shrink-0 flex justify-end gap-3">
                            <button
                                onClick={handleCloseBookingModal}
                                className="px-6 py-3 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all font-medium"
                            >
                                Vazgeç
                            </button>
                            <button
                                onClick={() => {
                                    if (!selectedPackageId && selectedExpert.packages && selectedExpert.packages.length > 0) {
                                        alert('Lütfen bir paket seçin veya vazgeç butonuna basın.');
                                        return;
                                    }
                                    setBookingStep('details');
                                }}
                                className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors shadow-md"
                            >
                                Devam Et
                            </button>
                        </div>
                    </>
                  ) : (
                    <>
                        {/* Booking Details Step */}
                        {/* Header - Fixed Top */}
                        <div className="p-6 border-b border-white/10 bg-[#020617] shrink-0 flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold text-white">Randevu Detayları</h3>
                                <p className="text-slate-400 text-sm mt-1">{selectedExpert.name} ile görüşme planla</p>
                                {selectedPackageId && (
                                    <div className="mt-2 bg-indigo-600/20 border border-indigo-500 rounded-lg p-2 text-xs text-indigo-300">
                                        Seçili Paket: <span className="font-bold">{selectedExpert.packages?.find(p => p.id === selectedPackageId)?.title}</span>
                                    </div>
                                )}
                            </div>
                            <button 
                                onClick={handleCloseBookingModal}
                                className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Body - Scrollable */}
                        <form onSubmit={submitBooking} className="flex-1 overflow-y-auto p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1">Görüşme Konusu / Hedefiniz</label>
                                <textarea 
                                    required
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                    className="w-full px-3 py-2 border border-white/10 bg-slate-800 text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent min-h-[200px] text-sm"
                                    placeholder="Örn: Haftalık beslenme planımı gözden geçirmek istiyorum..."
                                />
                            </div>
                            <div className="bg-blue-900/20 border border-blue-800 p-3 rounded-lg flex items-start gap-3 text-sm text-blue-300">
                                <Clock className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                <p>Demo modunda randevular otomatik olarak yarın için oluşturulur. Uzman onayladığında kesinleşir.</p>
                            </div>
                        </form>

                        {/* Footer - Fixed Bottom - Booking Details */}
                        <div className="p-6 border-t border-white/10 bg-[#020617] shrink-0 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setBookingStep('packages')}
                                className="px-6 py-3 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all font-medium"
                            >
                                Geri
                            </button>
                            <button 
                                type="submit"
                                onClick={(e) => {
                                    e.preventDefault();
                                    submitBooking(e);
                                }}
                                className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors shadow-md"
                            >
                                Talebi Gönder
                            </button>
                        </div>
                    </>
                  )}
              </div>
          </div>,
          document.body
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
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-900/50 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-sm transition-colors">
          <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Uzman veya hizmet ara..." 
                className="w-full pl-9 pr-4 py-2 border border-white/10 bg-slate-800 text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
              />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-300 bg-slate-800 rounded-lg hover:bg-slate-700">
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
              <div key={expert.id} className="bg-slate-900/50 backdrop-blur-md p-6 rounded-xl border border-white/10 hover:border-indigo-500/50 transition-all shadow-sm hover:shadow-md group flex flex-col">
                <div className="flex items-start gap-4 mb-4">
                  <img src={expert.avatarUrl} alt={expert.name} className="w-16 h-16 rounded-full object-cover border-2 border-slate-700 shadow-sm" />
                  <div>
                    <h3 className="font-semibold text-white group-hover:text-indigo-400 transition-colors text-lg">{expert.name}</h3>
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
                      <span className="text-slate-200 font-medium">{expert.rating || '5.0'}</span>
                      <span className="text-slate-400 text-xs ml-1">({expert.reviewCount || 0} Değerlendirme)</span>
                    </div>
                  </div>
                </div>
                
                <p className="text-slate-400 text-sm mb-6 flex-1 line-clamp-2">
                    {expert.bio 
                        ? expert.bio
                        : (expert.specialization 
                            ? `${expert.specialization} alanında profesyonel koçluk ve birebir takip.` 
                            : 'Kişiye özel programlar ve birebir takip ile hedeflerinize ulaşmanıza yardımcı oluyorum.')}
                </p>

                <div className="mt-auto pt-4 border-t border-slate-800 flex gap-3">
                    <button 
                        onClick={() => setViewingProfile(expert)}
                        className="flex-1 py-2 text-sm font-medium text-indigo-400 bg-indigo-900/20 rounded-lg hover:bg-indigo-900/40 transition-colors flex items-center justify-center gap-1"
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
                        <div className="flex-1 py-2 text-[10px] font-black uppercase text-center text-gray-400 bg-slate-800 rounded-lg border border-slate-700 flex items-center justify-center">
                            Onaylı Uzman
                        </div>
                    )}
                </div>
              </div>
            ))}
            
            {activeExperts.length === 0 && (
                <div className="col-span-full text-center py-12 text-slate-400 bg-slate-900/50 backdrop-blur-md rounded-xl border border-dashed border-white/10">
                    Henüz onaylanmış uzman bulunmamaktadır.
                </div>
            )}
          </div>
        </section>
    </div>
  );
};

export default MemberDashboard;
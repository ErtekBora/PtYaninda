import React, { useState, useRef } from 'react';
import { User, UserRole, ExpertiseType } from '../types';
import { Save, User as UserIcon, Award, CheckCircle, Plus, X, Camera, Loader2, AlertCircle } from 'lucide-react';

interface ProfileSettingsProps {
    user: User;
    onUpdateProfile: (userId: string, updates: Partial<User>) => void;
}

const ProfileSettings: React.FC<ProfileSettingsProps> = ({ user, onUpdateProfile }) => {
    const [name, setName] = useState(user.name);
    const [email, setEmail] = useState(user.email);
    const [bio, setBio] = useState(user.bio || '');
    const [specialization, setSpecialization] = useState(user.specialization || '');
    const [expertise, setExpertise] = useState<ExpertiseType>(user.expertise || ExpertiseType.PERSONAL_TRAINER);
    const [certificates, setCertificates] = useState<string[]>(user.certificates || []);
    const [newCert, setNewCert] = useState('');
    const [isSaved, setIsSaved] = useState(false);
    
    // Avatar Upload State
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleAddCertificate = (e: React.FormEvent) => {
        e.preventDefault();
        if (newCert.trim()) {
            setCertificates([...certificates, newCert.trim()]);
            setNewCert('');
        }
    };

    const handleRemoveCertificate = (index: number) => {
        setCertificates(certificates.filter((_, i) => i !== index));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onUpdateProfile(user.id, {
            name,
            email,
            bio,
            specialization,
            expertise: user.role === UserRole.EXPERT ? expertise : undefined,
            certificates: user.role === UserRole.EXPERT ? certificates : undefined
        });
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
    };

    // Helper to resize image to prevent LocalStorage overflow
    const resizeImage = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target?.result as string;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    // Resize to max 500px width/height to save space
                    const MAX_SIZE = 500;
                    let width = img.width;
                    let height = img.height;

                    if (width > height) {
                        if (width > MAX_SIZE) {
                            height *= MAX_SIZE / width;
                            width = MAX_SIZE;
                        }
                    } else {
                        if (height > MAX_SIZE) {
                            width *= MAX_SIZE / height;
                            height = MAX_SIZE;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(img, 0, 0, width, height);
                    
                    // Convert to JPEG with 0.8 quality
                    resolve(canvas.toDataURL('image/jpeg', 0.8));
                };
                img.onerror = (err) => reject(err);
            };
            reader.onerror = (err) => reject(err);
        });
    };

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validation
        if (!file.type.startsWith('image/')) {
            setUploadError('Lütfen geçerli bir resim dosyası seçin.');
            return;
        }
        if (file.size > 5 * 1024 * 1024) { // 5MB limit
            setUploadError('Dosya boyutu 5MB\'dan küçük olmalıdır.');
            return;
        }

        setUploadError(null);
        setIsUploading(true);

        try {
            // Resize and get Base64 string
            const resizedImage = await resizeImage(file);
            
            // Update immediately
            onUpdateProfile(user.id, { avatarUrl: resizedImage });
            
        } catch (error) {
            console.error("Avatar upload failed", error);
            setUploadError('Resim işlenirken bir hata oluştu.');
        } finally {
            setIsUploading(false);
            // Reset input so same file can be selected again if needed
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Profil Ayarları</h2>
                {isSaved && (
                    <div className="flex items-center gap-2 text-green-600 bg-green-50 dark:bg-green-900/20 px-3 py-1.5 rounded-lg border border-green-200 dark:border-green-800 text-sm animate-bounce">
                        <CheckCircle className="w-4 h-4" />
                        <span>Başarıyla kaydedildi</span>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left: Avatar Display */}
                <div className="md:col-span-1 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800 flex flex-col items-center text-center">
                    <div 
                        className="relative mb-4 group cursor-pointer"
                        onClick={() => !isUploading && fileInputRef.current?.click()}
                    >
                        <div className="relative w-32 h-32">
                            <img 
                                src={user.avatarUrl} 
                                alt={user.name} 
                                className={`w-full h-full rounded-2xl object-cover border-4 border-indigo-50 dark:border-slate-800 shadow-md transition-opacity ${isUploading ? 'opacity-50' : ''}`}
                            />
                            {/* Hover Overlay */}
                            <div className="absolute inset-0 bg-black/40 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Camera className="w-8 h-8 text-white/90" />
                            </div>
                            
                            {/* Loading State */}
                            {isUploading && (
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                                </div>
                            )}

                            {/* Role Badge */}
                            <div className="absolute -bottom-2 -right-2 bg-indigo-600 text-white p-2 rounded-lg shadow-lg z-10 pointer-events-none">
                                <UserIcon className="w-4 h-4" />
                            </div>
                        </div>
                    </div>

                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleAvatarChange} 
                        className="hidden" 
                        accept="image/png, image/jpeg, image/webp" 
                    />

                    {uploadError && (
                        <div className="mb-3 text-xs text-red-500 font-medium flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {uploadError}
                        </div>
                    )}

                    <p className="text-xs text-gray-400 mb-2">Resmi değiştirmek için üzerine tıklayın</p>

                    <h3 className="font-bold text-gray-900 dark:text-white">{user.name}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-widest mt-1">
                        {user.role === 'ADMIN' ? 'Yönetici' : user.role === 'EXPERT' ? 'Uzman' : 'Müşteri'}
                    </p>
                    <div className="mt-6 w-full pt-6 border-t border-gray-50 dark:border-slate-800 text-left">
                        <p className="text-xs text-gray-400 uppercase font-bold mb-2">Hesap Durumu</p>
                        <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${user.status === 'active' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                            <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">{user.status === 'active' ? 'Aktif' : 'Dondurulmuş'}</span>
                        </div>
                        {user.role === UserRole.EXPERT && (
                            <div className="mt-4">
                                <p className="text-xs text-gray-400 uppercase font-bold mb-2">Onay Durumu</p>
                                <span className={`text-xs px-2 py-1 rounded-full ${user.isApproved ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                                    {user.isApproved ? 'Onaylı' : 'Onay Bekliyor'}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: Form */}
                <form onSubmit={handleSubmit} className="md:col-span-2 bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Ad Soyad</label>
                            <input 
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white transition-all text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">E-posta Adresi</label>
                            <input 
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white transition-all text-sm"
                            />
                        </div>
                    </div>

                    {user.role === UserRole.EXPERT && (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Ana Uzmanlık</label>
                                    <select 
                                        value={expertise}
                                        onChange={(e) => setExpertise(e.target.value as ExpertiseType)}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white transition-all text-sm"
                                    >
                                        <option value={ExpertiseType.PERSONAL_TRAINER}>Kişisel Antrenör</option>
                                        <option value={ExpertiseType.DIETITIAN}>Diyetisyen</option>
                                        <option value={ExpertiseType.PSYCHOLOGIST}>Psikolog</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Alt Branş / Uzmanlık</label>
                                    <input 
                                        type="text"
                                        placeholder="Örn: Hipertrofi & Güç"
                                        value={specialization}
                                        onChange={(e) => setSpecialization(e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white transition-all text-sm"
                                    />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-2">
                                    <Award className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                                    Sertifikalar ve Eğitimler
                                </label>
                                <div className="flex gap-2">
                                    <input 
                                        type="text"
                                        placeholder="Yeni sertifika ekle..."
                                        value={newCert}
                                        onChange={(e) => setNewCert(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCertificate(e))}
                                        className="flex-1 px-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white transition-all text-sm"
                                    />
                                    <button 
                                        type="button"
                                        onClick={handleAddCertificate}
                                        className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
                                    >
                                        <Plus className="w-5 h-5" />
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {certificates.length === 0 && (
                                        <p className="text-xs text-gray-400 italic">Henüz sertifika eklenmedi.</p>
                                    )}
                                    {certificates.map((cert, index) => (
                                        <div 
                                            key={index}
                                            className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800 rounded-lg text-xs font-medium animate-fade-in"
                                        >
                                            {cert}
                                            <button 
                                                type="button"
                                                onClick={() => handleRemoveCertificate(index)}
                                                className="hover:text-indigo-900 dark:hover:text-indigo-200 transition-colors"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Hakkımda / Biyografi</label>
                        <textarea 
                            rows={4}
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            placeholder="Kendinizi ve tecrübelerinizi kısaca anlatın..."
                            className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white transition-all text-sm"
                        />
                    </div>

                    <div className="pt-4 border-t border-gray-50 dark:border-slate-800 flex justify-end">
                        <button 
                            type="submit"
                            className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-100 dark:shadow-none transition-all"
                        >
                            <Save className="w-4 h-4" />
                            Değişiklikleri Kaydet
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProfileSettings;
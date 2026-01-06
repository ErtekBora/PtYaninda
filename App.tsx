import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import AdminDashboard from './pages/AdminDashboard';
import CoachDashboard from './pages/CoachDashboard'; 
import MemberDashboard from './pages/MemberDashboard'; 
import ProfileSettings from './pages/ProfileSettings';
import ChatPage from './pages/ChatPage';
import { User, UserRole, ExpertiseType, Session, SiteConfig } from './types';
import { Activity, Users, Shield, Dumbbell, ArrowRight, Check, ArrowLeft, Database, Star, Zap, Mail, LogIn, CloudCheck, X, Briefcase, Lock, Calendar, Sparkles } from 'lucide-react';
import { MOCK_USERS, MOCK_SESSIONS } from './constants';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [authView, setAuthView] = useState<'landing' | 'register' | 'login' | 'login_demo'>('landing');
  const [isSyncing, setIsSyncing] = useState(false);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>({ siteName: 'PtYaninda' });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
      return (localStorage.getItem('theme') as 'light' | 'dark') || 'light';
  });
  
  const [users, setUsers] = useState<User[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);

  useEffect(() => {
    const initData = async () => {
        try {
            // TODO: Replace with your own service calls
            const loadedUsers = [...MOCK_USERS];
            const loadedSessions = [...MOCK_SESSIONS];
            const config = { siteName: 'PtYaninda' };
            
            setUsers(loadedUsers);
            setSessions(loadedSessions);
            setSiteConfig(config);

            // Clear any saved session to always show entrance page on load
            localStorage.removeItem('ptyaninda_active_session_id');
        } catch (error) {
            console.error("Failed to initialize app data", error);
        }
    };
    initData();
  }, []);

  // Theme Effect
  useEffect(() => {
      const root = window.document.documentElement;
      if (theme === 'dark') {
          root.classList.add('dark');
      } else {
          root.classList.remove('dark');
      }
      localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
      setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const triggerSyncIndicator = () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 1500);
  };

  const handleUpdateSiteConfig = async (updates: Partial<SiteConfig>) => {
    setIsSyncing(true);
    // TODO: Replace with your own service call
    const updated = { ...siteConfig, ...updates };
    setSiteConfig(updated);
    setTimeout(() => setIsSyncing(false), 1500);
  };

  const handleLogin = (email: string, password?: string) => {
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
      alert("Bu e-posta adresi ile kayıtlı bir kullanıcı bulunamadı.");
      return;
    }

    if (password && user.password && user.password !== password) {
      alert("Hatalı şifre. Lütfen tekrar deneyin.");
      return;
    }

    if (user.status === 'suspended') {
      alert("Hesabınız dondurulmuştur.");
      return;
    }

    localStorage.setItem('ptyaninda_active_session_id', user.id);
    setCurrentUser(user);
    setCurrentView('dashboard');
  };

  const handleDemoLogin = (role: UserRole, specificUser?: User) => {
    let targetUser: User | undefined;
    if (specificUser) {
        targetUser = specificUser;
    } else {
        targetUser = users.find(u => u.role === role && u.isApproved && u.status === 'active');
        if (!targetUser) targetUser = users.find(u => u.role === role && u.status !== 'suspended');
    }

    if (targetUser) {
        localStorage.setItem('ptyaninda_active_session_id', targetUser.id);
        setCurrentUser(targetUser);
        setCurrentView('dashboard');
    }
  };

  const handleLogout = () => {
      localStorage.removeItem('ptyaninda_active_session_id');
      setCurrentUser(null);
      setAuthView('landing');
      setCurrentView('dashboard');
  };

  const handleRegister = async (newUser: User) => {
    setIsSyncing(true);
    // TODO: Replace with your own service call
    const updatedUserList = [...users, newUser];
    setUsers(updatedUserList);
    localStorage.setItem('ptyaninda_active_session_id', newUser.id);
    setCurrentUser(newUser);
    setCurrentView('dashboard');
    setTimeout(() => setIsSyncing(false), 1500);
  };

  const renderContent = () => {
    if (!currentUser) {
        if (authView === 'register') return <RegisterPage onRegister={handleRegister} onBack={() => setAuthView('landing')} />;
        if (authView === 'login') return <LoginPage onLogin={handleLogin} onBack={() => setAuthView('landing')} onNavigateToRegister={() => setAuthView('register')} onNavigateToDemo={() => setAuthView('login_demo')} />;
        if (authView === 'login_demo') return <DemoLoginPage onLogin={handleDemoLogin} users={users} onBack={() => setAuthView('login')} />;
        return <LandingPage onNavigate={setAuthView} siteConfig={siteConfig} />;
    }

    const freshUser = users.find(u => u.id === currentUser.id);
    if (freshUser && freshUser.status === 'suspended') {
        handleLogout();
        return null;
    }

    if (currentView === 'settings') return <ProfileSettings user={freshUser || currentUser} onUpdateProfile={async (id, updates) => {
        setIsSyncing(true);
        // TODO: Replace with your own service call
        const updated = users.map(u => u.id === id ? { ...u, ...updates } : u);
        setUsers(updated);
        setCurrentUser(prev => prev ? ({ ...prev, ...updates }) : null);
        setTimeout(() => setIsSyncing(false), 1500);
    }} />;

    if (currentView === 'messages') {
      return <ChatPage currentUser={freshUser || currentUser} users={users} sessions={sessions} />;
    }

    if (currentView === 'experts') {
        const blockedIds = freshUser?.blockedUserIds || [];
        const availableExperts = users.filter(u => u.role === UserRole.EXPERT && !blockedIds.includes(u.id));
        return <MemberDashboard currentUser={freshUser || currentUser} experts={availableExperts} onBookSession={async (s) => { 
            setIsSyncing(true);
            // TODO: Replace with your own service call
            setSessions([...sessions, s]); 
            setTimeout(() => setIsSyncing(false), 1500);
        }} onBlockExpert={async (id) => {
            setIsSyncing(true);
            // TODO: Replace with your own service call
            const currentBlocked = freshUser?.blockedUserIds || [];
            const updated = users.map(u => u.id === currentUser.id ? { ...u, blockedUserIds: [...currentBlocked, id] } : u);
            setUsers(updated);
            setTimeout(() => setIsSyncing(false), 1500);
        }} />;
    }

    if (currentView === 'dashboard') {
        switch (currentUser.role) {
          case UserRole.ADMIN: 
              return <AdminDashboard 
                  users={users} 
                  siteConfig={siteConfig}
                  onApproveUser={async id => { 
                    setIsSyncing(true);
                    // TODO: Replace with your own service call
                    setUsers(users.map(u => u.id === id ? { ...u, isApproved: true } : u)); 
                    setTimeout(() => setIsSyncing(false), 1500);
                  }} 
                  onDeleteUser={async id => { 
                    setIsSyncing(true);
                    // TODO: Replace with your own service call
                    setUsers(users.filter(u => u.id !== id)); 
                    setTimeout(() => setIsSyncing(false), 1500);
                  }} 
                  onToggleStatus={async id => {
                    setIsSyncing(true);
                    // TODO: Replace with your own service call
                    const u = users.find(x => x.id === id);
                    if (u) setUsers(users.map(user => user.id === id ? { ...user, status: user.status === 'active' ? 'suspended' : 'active' } : user));
                    setTimeout(() => setIsSyncing(false), 1500);
                  }} 
                  onUpdateUser={async (id, up) => { 
                    setIsSyncing(true);
                    // TODO: Replace with your own service call
                    setUsers(users.map(u => u.id === id ? { ...u, ...up } : u)); 
                    setTimeout(() => setIsSyncing(false), 1500);
                  }} 
                  onCreateUser={async u => { 
                    setIsSyncing(true);
                    // TODO: Replace with your own service call
                    setUsers([...users, u]); 
                    setTimeout(() => setIsSyncing(false), 1500);
                  }} 
                  onUpdateSiteConfig={handleUpdateSiteConfig} 
              />;
          
          case UserRole.EXPERT: 
              return <CoachDashboard 
                  currentUser={freshUser || currentUser} 
                  sessions={sessions} 
                  onUpdateSessionStatus={async (id, st) => { 
                      setIsSyncing(true);
                      // TODO: Replace with your own service call
                      setSessions(sessions.map(s => s.id === id ? { ...s, status: st } : s)); 
                      setTimeout(() => setIsSyncing(false), 1500);
                  }} 
                  onUpdateCoachProfile={async (id, updates) => {
                      setIsSyncing(true);
                      // TODO: Replace with your own service call
                      const updated = users.map(u => u.id === id ? { ...u, ...updates } : u);
                      setUsers(updated);
                      setCurrentUser(prev => prev ? ({ ...prev, ...updates }) : null);
                      setTimeout(() => setIsSyncing(false), 1500);
                  }} 
              />;
          
          case UserRole.CLIENT: 
              return <MemberDashboard 
                  currentUser={freshUser || currentUser} 
                  experts={users.filter(u => u.role === UserRole.EXPERT)} 
                  onBookSession={async (s) => { 
                      setIsSyncing(true);
                      // TODO: Replace with your own service call
                      setSessions([...sessions, s]); 
                      setTimeout(() => setIsSyncing(false), 1500);
                  }} 
              />;
          
          default: 
              return null;
        }
    }

    return null;
  };

  return (
    <div className="relative min-h-screen bg-slate-950 overflow-hidden">
      {/* Glassmorphism Background Gradient Blobs - pointer-events-none ensures no click blocking */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />
      
      {/* Main App Container - contains all interactive content */}
      <div className="relative z-10">
        <Layout 
          currentUser={currentUser} 
          onLogout={handleLogout} 
          currentView={currentView} 
          onChangeView={setCurrentView}
        >
          {renderContent()}
        </Layout>
      </div>

      {/* Cloud Sync Indicator - Fixed Bottom Right */}
      {currentUser && (
        <div className={`fixed bottom-4 right-4 z-[100] pointer-events-none flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 backdrop-blur-xl border shadow-lg text-[10px] font-bold uppercase tracking-wider transition-all duration-500 ${isSyncing ? 'text-indigo-400 border-indigo-500/30 shadow-indigo-500/20' : 'text-slate-500 border-white/5 opacity-60'}`}>
          <CloudCheck className={`w-3.5 h-3.5 ${isSyncing ? 'animate-pulse' : ''}`} />
          <span>{isSyncing ? 'Kaydediliyor...' : 'Senkronize'}</span>
        </div>
      )}
    </div>
  );
};

// --- AUTH COMPONENTS ---

const AuthLayout: React.FC<{ children: React.ReactNode, title: string, subtitle?: string, onBack: () => void }> = ({ children, title, subtitle, onBack }) => (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-6 relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px]"></div>
        <div className="w-full max-w-md z-10 animate-fade-in-up">
            <div className="flex justify-between items-center mb-8">
                <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group">
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    <span className="text-sm font-medium">Geri</span>
                </button>
                <div className="flex items-center gap-2 font-bold text-2xl text-white"><Activity className="w-8 h-8 text-indigo-500" /><span>PtYaninda</span></div>
            </div>
            <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
                <h2 className="text-3xl font-black text-white tracking-tight mb-2">{title}</h2>
                {subtitle && <p className="text-slate-400 text-sm mb-8">{subtitle}</p>}
                {children}
            </div>
        </div>
    </div>
);

const LoginPage: React.FC<{ onLogin: (e: string, p: string) => void, onBack: () => void, onNavigateToRegister: () => void, onNavigateToDemo: () => void }> = ({ onLogin, onBack, onNavigateToRegister, onNavigateToDemo }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    return (
        <AuthLayout title="Giriş Yap" subtitle="Hesabınıza erişmek için bilgilerinizi girin." onBack={onBack}>
            <form onSubmit={e => { e.preventDefault(); onLogin(email, password); }} className="space-y-5">
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">E-posta</label>
                    <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                        <input type="email" required placeholder="ornek@email.com" value={email} onChange={e => setEmail(e.target.value)} className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-slate-600 focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all text-sm" />
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">Şifre</label>
                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                        <input type="password" required placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-slate-600 focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all text-sm" />
                    </div>
                </div>
                <button type="submit" className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl transition-all shadow-lg shadow-indigo-600/20">Giriş Yap</button>
            </form>
            <div className="mt-8 space-y-4">
                <button onClick={onNavigateToDemo} className="w-full py-4 bg-white/5 border border-white/10 text-white font-bold rounded-2xl flex items-center justify-center gap-2"><Zap className="w-4 h-4 text-amber-400" /> Demo Modu</button>
                <p className="text-center text-slate-400 text-sm">Hesabınız yok mu? <button onClick={onNavigateToRegister} className="text-indigo-400 font-bold">Kaydolun</button></p>
            </div>
        </AuthLayout>
    );
};

const RegisterPage: React.FC<{ onRegister: (u: User) => void, onBack: () => void }> = ({ onRegister, onBack }) => {
    const [role, setRole] = useState<UserRole>(UserRole.CLIENT);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [expertise, setExpertise] = useState<ExpertiseType>(ExpertiseType.PERSONAL_TRAINER);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onRegister({
            id: Date.now().toString(),
            name, email, password, role,
            avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`,
            isApproved: role === UserRole.CLIENT,
            status: 'active',
            blockedUserIds: [],
            expertise: role === UserRole.EXPERT ? expertise : undefined
        });
    };

    return (
        <AuthLayout title="Kaydol" subtitle="PtYaninda topluluğuna katılarak gelişmeye başlayın." onBack={onBack}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                    <button type="button" onClick={() => setRole(UserRole.CLIENT)} className={`py-3 rounded-2xl border text-xs font-bold uppercase transition-all ${role === UserRole.CLIENT ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white/5 border-white/10 text-slate-400'}`}>Müşteri</button>
                    <button type="button" onClick={() => setRole(UserRole.EXPERT)} className={`py-3 rounded-2xl border text-xs font-bold uppercase transition-all ${role === UserRole.EXPERT ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white/5 border-white/10 text-slate-400'}`}>Uzman</button>
                </div>
                <input required placeholder="Ad Soyad" value={name} onChange={e => setName(e.target.value)} className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white outline-none text-sm" />
                <input required type="email" placeholder="E-posta" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white outline-none text-sm" />
                <input required type="password" placeholder="Şifre" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white outline-none text-sm" />
                {role === UserRole.EXPERT && (
                    <select value={expertise} onChange={e => setExpertise(e.target.value as ExpertiseType)} className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white outline-none text-sm appearance-none">
                        <option value={ExpertiseType.PERSONAL_TRAINER} className="bg-slate-900">Kişisel Antrenör</option>
                        <option value={ExpertiseType.DIETITIAN} className="bg-slate-900">Diyetisyen</option>
                        <option value={ExpertiseType.PSYCHOLOGIST} className="bg-slate-900">Psikolog</option>
                    </select>
                )}
                <button type="submit" className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg mt-2">Hesap Oluştur</button>
            </form>
        </AuthLayout>
    );
};

const DemoLoginPage: React.FC<{ onLogin: (role: UserRole, user?: User) => void, users: User[], onBack: () => void }> = ({ onLogin, users, onBack }) => (
    <AuthLayout title="Hızlı Erişim" subtitle="Bir rol seçerek platformu anında deneyimleyin." onBack={onBack}>
        <div className="space-y-3">
            {[UserRole.ADMIN, UserRole.EXPERT, UserRole.CLIENT].map(r => (
                <button key={r} onClick={() => onLogin(r)} className={`w-full p-4 border border-white/10 rounded-2xl flex items-center gap-3 hover:bg-white/5 transition-all text-white font-bold text-sm uppercase`}>
                    {r === UserRole.ADMIN ? <Shield className="w-5 h-5" /> : r === UserRole.EXPERT ? <Dumbbell className="w-5 h-5" /> : <Users className="w-5 h-5" />}
                    {r} Görünümü
                </button>
            ))}
            <div className="pt-4 flex justify-center"><button onClick={() => { localStorage.removeItem('ptyaninda_active_session_id'); window.location.reload(); }} className="text-[10px] font-black text-slate-600 uppercase tracking-widest hover:text-red-400 transition-colors">Veritabanını Sıfırla</button></div>
        </div>
    </AuthLayout>
);

const HeaderSlider: React.FC = () => {
    const [currentIndex, setCurrentIndex] = React.useState(0);
    
    const features = [
        { text: 'Yapay Zeka Destekli Analiz', icon: Zap },
        { text: 'Alanında Uzman Eğitmenler', icon: Activity },
        { text: '7/24 Online Randevu', icon: Calendar },
        { text: 'Kişiselleştirilmiş Programlar', icon: Check },
        { text: 'İlk Üyeliğe Özel %20 İndirim', icon: Sparkles },
    ];
    
    React.useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % features.length);
        }, 3000);
        return () => clearInterval(interval);
    }, []);
    
    const CurrentIcon = features[currentIndex].icon;
    
    return (
        <div className="hidden md:flex flex-1 justify-center max-w-md mx-auto">
            <div className="flex items-center gap-2 px-6 py-2 bg-slate-900/60 backdrop-blur-md border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.2)] rounded-full transition-all duration-500">
                <CurrentIcon className="w-4 h-4 text-indigo-400 animate-pulse" />
                <span className="text-sm text-slate-100 font-semibold tracking-wide transition-all duration-500">
                    {features[currentIndex].text}
                </span>
            </div>
        </div>
    );
};

const LandingPage: React.FC<{ onNavigate: (view: 'register' | 'login' | 'login_demo') => void, siteConfig: SiteConfig }> = ({ onNavigate, siteConfig }) => {
    // Increased quality parameters for Unsplash fallback (w=3840 for 4K, q=100 for max quality)
    const bgImage = siteConfig.backgroundImage || 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=100&w=3840&auto=format&fit=crop';
    
    return (
        <div className="min-h-screen bg-black flex flex-col font-sans text-white overflow-hidden relative">
          {/* Enhanced image rendering with contrast and brightness filters for sharper look */}
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-70 transition-all duration-1000" 
            style={{ 
                backgroundImage: `url('${bgImage}')`,
                filter: 'brightness(0.9) contrast(1.1)',
                imageRendering: 'auto'
            }}
          ></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/10"></div>
          <nav className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
            <div className="flex items-center gap-2 font-bold text-3xl text-white tracking-tighter"><Activity className="w-8 h-8 text-indigo-500" /><span>PtYaninda</span></div>
            <HeaderSlider />
            <div className="flex gap-4 items-center">
               <button onClick={() => onNavigate('login')} className="text-sm font-semibold text-gray-300 hover:text-white transition-colors tracking-wide">GİRİŞ YAP</button>
               <button onClick={() => onNavigate('register')} className="px-6 py-2.5 text-sm font-bold bg-white text-black hover:bg-gray-200 rounded-full transition-all">KAYIT OL</button>
            </div>
          </nav>
          <div className="relative z-10 flex-1 flex flex-col justify-center items-center text-center px-4">
            <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-900/40 border border-indigo-500/30 backdrop-blur-md text-indigo-300 text-sm font-medium"><Star className="w-3 h-3 fill-current" /><span>Yeni Nesil Koçluk</span></div>
              <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tighter">Sınırlarını <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Yeniden Çiz</span></h1>
              <p className="text-xl md:text-2xl text-gray-300 max-w-2xl mx-auto font-light leading-relaxed">Potansiyelinizi zirveye taşımak için uzmanlarla buluşun.</p>
              <div className="flex flex-col sm:flex-row gap-5 justify-center pt-8">
                <button onClick={() => onNavigate('register')} className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-lg rounded-full transition-all flex items-center gap-3">Hemen Başla <ArrowRight className="w-5 h-5" /></button>
                <button onClick={() => onNavigate('login_demo')} className="px-8 py-4 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-bold text-lg rounded-full">Demo İncele</button>
              </div>
            </div>
          </div>
        </div>
    );
};

export default App;
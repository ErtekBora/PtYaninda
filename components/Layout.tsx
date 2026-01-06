import React, { ReactNode } from 'react';
import { UserRole, User } from '../types';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  LogOut, 
  Menu,
  Activity,
  Dumbbell,
  User as UserIcon,
  MessageSquare,
  X
} from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
  currentUser: User | null;
  onLogout: () => void;
  currentView: string;
  onChangeView: (view: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  currentUser, 
  onLogout,
  currentView,
  onChangeView
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  // Ensure mobile menu closes on window resize to desktop
  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024 && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isMobileMenuOpen]);

  if (!currentUser) return <>{children}</>;

  const getNavItems = () => {
    const commonItems = [
      { id: 'settings', label: 'Profilim', icon: UserIcon },
    ];

    switch (currentUser.role) {
      case UserRole.ADMIN:
        return [
          { id: 'dashboard', label: 'Kontrol Paneli', icon: LayoutDashboard },
          { id: 'experts', label: 'Uzman Listesi', icon: Dumbbell },
          ...commonItems
        ];
      case UserRole.EXPERT:
        if (!currentUser.isApproved) {
            return [
              { id: 'dashboard', label: 'Durum', icon: LayoutDashboard },
              ...commonItems
            ];
        }
        return [
          { id: 'dashboard', label: 'Kontrol Paneli', icon: LayoutDashboard },
          { id: 'clients', label: 'Danışanlarım', icon: Users },
          { id: 'schedule', label: 'Takvimim', icon: Calendar },
          { id: 'messages', label: 'Mesajlar', icon: MessageSquare },
          ...commonItems
        ];
      case UserRole.CLIENT:
        return [
          { id: 'dashboard', label: 'Ana Sayfa', icon: LayoutDashboard },
          { id: 'experts', label: 'Uzman Bul', icon: Dumbbell },
          { id: 'schedule', label: 'Randevularım', icon: Calendar },
          { id: 'messages', label: 'Mesajlar', icon: MessageSquare },
          ...commonItems
        ];
      default:
        return commonItems;
    }
  };

  const navItems = getNavItems();

  return (
    <div className="flex h-screen bg-[#020617] overflow-hidden">
      
      {/* Mobile Sidebar Overlay - CRITICAL: lg:hidden prevents ghost overlay on desktop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* SIDEBAR - Fixed on mobile, relative on desktop (lg:relative) */}
      {/* Z-INDEX: z-[999] ensures clickability (test button at 9999 works, so we need high z-index) */}
      <aside className={`
        fixed lg:relative inset-y-0 left-0 z-[999]
        w-72 flex-shrink-0 
        bg-[#020617] border-r border-white/10
        transform transition-transform duration-300 ease-in-out
        pointer-events-auto
        ${isMobileMenuOpen ? 'translate-x-0 shadow-2xl shadow-black' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Sidebar Header */}
        <div className="flex items-center justify-between px-6 h-16 border-b border-white/10 bg-[#020617]">
          <div className="flex items-center gap-3">
            <Activity className="w-7 h-7 text-indigo-500" />
            <span className="font-bold text-xl text-white tracking-tight">PtYaninda</span>
          </div>
          <button 
            onClick={() => setIsMobileMenuOpen(false)}
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:bg-white/5 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col h-[calc(100vh-4rem)] p-4 bg-[#020617] pointer-events-auto">
          <div className="space-y-1.5 flex-1 overflow-y-auto scrollbar-thin">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log('Navigation clicked:', item.id);
                  onChangeView(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`
                  flex items-center w-full px-4 py-3.5 text-sm font-semibold rounded-xl transition-all cursor-pointer pointer-events-auto
                  ${currentView === item.id
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }
                `}
              >
                <item.icon className="w-5 h-5 mr-3 flex-shrink-0" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
          
          {/* User Profile */}
          <div className="mt-4 pt-4 border-t border-white/10 space-y-2.5 bg-[#020617] pointer-events-auto">
            <div className="flex items-center px-4 py-3 rounded-xl bg-white/5 border border-white/5">
              <img 
                src={currentUser.avatarUrl} 
                alt={currentUser.name} 
                className="w-10 h-10 rounded-lg mr-3 object-cover bg-slate-800"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white truncate">
                  {currentUser.name}
                </p>
                <p className="text-xs text-slate-400 truncate mt-0.5 capitalize">
                  {currentUser.role === 'EXPERT' ? 'Uzman' : currentUser.role === 'CLIENT' ? 'Müşteri' : 'Yönetici'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Logout clicked!');
                onLogout();
              }}
              className="flex items-center w-full px-4 py-3.5 text-sm font-semibold text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-xl transition-all border border-transparent hover:border-red-500/20 cursor-pointer pointer-events-auto"
            >
              <LogOut className="w-5 h-5 mr-3 flex-shrink-0" />
              <span>Çıkış Yap</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* MAIN CONTENT - Lower z-index than sidebar, won't block clicks */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#020617]">
        
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between px-4 h-16 bg-[#020617] border-b border-white/10 shrink-0 sticky top-0 z-40 shadow-md shadow-black/50 pointer-events-auto">
          <div className="flex items-center gap-3">
            <Activity className="w-6 h-6 text-indigo-500" />
            <span className="font-bold text-lg text-white tracking-tight">PtYaninda</span>
          </div>
          <button 
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 text-slate-400 hover:bg-white/5 hover:text-white rounded-lg transition-all"
          >
            <Menu className="w-6 h-6" />
          </button>
        </header>

        {/* Scrollable Content Area */}
        <main className="flex-1 overflow-y-auto w-full bg-[#020617]">
          <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
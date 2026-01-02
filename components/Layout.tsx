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
  Settings,
  User as UserIcon,
  Sun,
  Moon,
  MessageSquare
} from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
  currentUser: User | null;
  onLogout: () => void;
  currentView: string;
  onChangeView: (view: string) => void;
  currentTheme?: 'light' | 'dark';
  toggleTheme?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  currentUser, 
  onLogout,
  currentView,
  onChangeView,
  currentTheme,
  toggleTheme
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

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
    <div className="flex h-screen bg-gray-50 dark:bg-slate-950 overflow-hidden transition-colors duration-300">
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30 w-64 bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 transform transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex items-center justify-between px-4 h-16 border-b border-gray-200 dark:border-slate-800">
          <div className="flex items-center gap-2 font-bold text-xl text-indigo-600 dark:text-indigo-400">
            <Activity className="w-8 h-8" />
            <span>Zenith</span>
          </div>
          {toggleTheme && (
              <button 
                onClick={toggleTheme}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-slate-800 transition-colors"
                title={currentTheme === 'dark' ? 'Aydınlık Mod' : 'Karanlık Mod'}
              >
                  {currentTheme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
          )}
        </div>

        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-4rem)] flex flex-col">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onChangeView(item.id);
                setIsMobileMenuOpen(false);
              }}
              className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                currentView === item.id
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400'
                  : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-slate-800'
              }`}
            >
              <item.icon className="w-5 h-5 mr-3" />
              {item.label}
            </button>
          ))}
          
          <div className="mt-auto pt-4 border-t border-gray-200 dark:border-slate-800">
            <div className="flex items-center px-4 py-3 mb-2">
              <img 
                src={currentUser.avatarUrl} 
                alt={currentUser.name} 
                className="w-8 h-8 rounded-full mr-3 border border-gray-200 dark:border-slate-700"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {currentUser.name}
                </p>
                <div className="flex items-center gap-1">
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate capitalize">
                    {currentUser.role === 'EXPERT' ? 'Uzman' : currentUser.role === 'CLIENT' ? 'Müşteri' : 'Yönetici'}
                    </p>
                    {currentUser.role === UserRole.EXPERT && (
                         <span className={`w-2 h-2 rounded-full ${currentUser.isApproved ? 'bg-green-500' : 'bg-amber-500'}`}></span>
                    )}
                </div>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center w-full px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Çıkış Yap
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between px-4 h-16 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 transition-colors">
          <div className="flex items-center gap-2 font-bold text-lg text-indigo-600 dark:text-indigo-400">
            <Activity className="w-6 h-6" />
            <span>Zenith</span>
          </div>
          <div className="flex items-center gap-2">
            {toggleTheme && (
                <button 
                    onClick={toggleTheme}
                    className="p-2 rounded-md text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-slate-800"
                >
                    {currentTheme === 'dark' ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
                </button>
            )}
            <button 
                onClick={() => setIsMobileMenuOpen(true)}
                className="p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-slate-800 rounded-md"
            >
                <Menu className="w-6 h-6" />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <div className="max-w-7xl mx-auto h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
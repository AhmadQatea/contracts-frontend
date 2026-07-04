import { useNavigate } from 'react-router-dom';
import { Menu, Bell, User, LogOut } from 'lucide-react';
import { useUiStore } from '../../store/uiStore';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from '../../i18n/useTranslation';
import { authApi } from '../../api/authApi';
import LanguageSwitcher from '../ui/LanguageSwitcher';

export default function TopNavbar() {
  const navigate = useNavigate();
  const { toggleSidebar } = useUiStore();
  const { user, logout } = useAuthStore();
  const { t } = useTranslation();

  const handleLogout = async () => {
    await authApi.logout();
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 bg-surface/80 backdrop-blur-md border-b border-border">
      <div className="flex items-center justify-between px-4 lg:px-6 h-16">
        <button onClick={toggleSidebar} className="p-2 rounded-lg text-text-muted hover:text-white hover:bg-secondary transition-colors cursor-pointer lg:hidden">
          <Menu size={20} />
        </button>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <button className="relative p-2 rounded-lg text-text-muted hover:text-white hover:bg-secondary transition-colors cursor-pointer">
            <Bell size={20} />
            <span className="absolute top-1.5 end-1.5 w-2 h-2 bg-accent rounded-full" />
          </button>
          <div className="flex items-center gap-3 ps-3 border-s border-border">
            <div className="hidden sm:block text-end">
              <p className="text-sm font-medium text-slate-200">{user?.name}</p>
              <p className="text-xs text-text-muted">{t('login.admin')}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
              <User size={18} className="text-primary" />
            </div>
            <button onClick={handleLogout} title={t('login.logout')} className="p-2 rounded-lg text-text-muted hover:text-red-400 hover:bg-secondary transition-colors cursor-pointer">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

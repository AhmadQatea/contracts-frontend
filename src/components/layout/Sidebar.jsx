import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  FilePlus,
  FileEdit,
  Clock,
  ShieldCheck,
  CheckCircle,
  Archive,
  FileStack,
  ScrollText,
  Settings,
  ChevronDown,
  X,
  List,
  Users,
  LayoutTemplate,
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { useUiStore } from '../../store/uiStore';
import { useTranslation } from '../../i18n/useTranslation';

const navConfig = [
  { to: '/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
  {
    labelKey: 'nav.contracts',
    icon: FileText,
    children: [
      { to: '/contracts', labelKey: 'nav.allContracts', icon: List },
      { to: '/contracts/create', labelKey: 'nav.createContract', icon: FilePlus },
      { to: '/contracts/draft', labelKey: 'nav.draft', icon: FileEdit },
      { to: '/contracts/pending-verification', labelKey: 'nav.pendingVerification', icon: Clock },
      { to: '/contracts/verified', labelKey: 'nav.pendingApproval', icon: ShieldCheck },
      { to: '/contracts/approved', labelKey: 'nav.approved', icon: CheckCircle },
      { to: '/contracts/archived', labelKey: 'nav.archived', icon: Archive },
    ],
  },
  { to: '/clients', labelKey: 'nav.clients', icon: Users },
  { to: '/addendums', labelKey: 'nav.addendums', icon: FileStack },
  { to: '/templates', labelKey: 'nav.templates', icon: LayoutTemplate },
  { to: '/audit-logs', labelKey: 'nav.auditLogs', icon: ScrollText },
  { to: '/settings', labelKey: 'nav.settings', icon: Settings },
];

function NavItem({ item, t }) {
  const location = useLocation();
  const hasChildren = item.children?.length > 0;
  const isChildActive = hasChildren && item.children.some((c) =>
    c.to === '/contracts' ? location.pathname === '/contracts' : location.pathname.startsWith(c.to)
  );
  const label = t(item.labelKey);

  if (!hasChildren) {
    return (
      <NavLink
        to={item.to}
        end={item.to === '/contracts'}
        className={({ isActive }) =>
          cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
            isActive ? 'bg-primary/15 text-primary' : 'text-text-muted hover:text-slate-200 hover:bg-surface-light'
          )
        }
      >
        <item.icon size={18} />
        {label}
      </NavLink>
    );
  }

  return (
    <div>
      <div className={cn('flex items-center gap-3 px-3 py-2.5 text-sm font-medium', isChildActive ? 'text-primary' : 'text-text-muted')}>
        <item.icon size={18} />
        {label}
        <ChevronDown size={14} className="ms-auto" />
      </div>
      <div className="ms-4 mt-1 space-y-0.5 border-s border-border ps-3">
        {item.children.map((child) => (
          <NavLink
            key={child.to}
            to={child.to}
            end={child.to === '/contracts'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors',
                isActive ? 'bg-primary/15 text-primary font-medium' : 'text-text-muted hover:text-slate-200 hover:bg-surface-light'
              )
            }
          >
            <child.icon size={16} />
            {t(child.labelKey)}
          </NavLink>
        ))}
      </div>
    </div>
  );
}

export default function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useUiStore();
  const { t } = useTranslation();

  return (
    <>
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside
        className={cn(
          'fixed top-0 start-0 z-50 h-full w-64 bg-surface border-e border-border flex flex-col transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full'
        )}
      >
        <div className="flex items-center justify-between px-4 py-4 border-b border-border">
          <div className="flex items-center gap-3 min-w-0">
            <div className="shrink-0 bg-white rounded-lg p-1.5">
              <img src="/logo.png" alt={t('common.companyName')} className="h-9 w-auto object-contain" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-text-muted leading-tight truncate">{t('common.contractManagement')}</p>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 text-text-muted hover:text-white cursor-pointer shrink-0">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navConfig.map((item) => (
            <NavItem key={item.labelKey} item={item} t={t} />
          ))}
        </nav>

        <div className="px-5 py-4 border-t border-border">
          <p className="text-xs text-text-muted">{t('common.version')}</p>
        </div>
      </aside>
    </>
  );
}

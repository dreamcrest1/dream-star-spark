import { ReactNode, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, BarChart3, LogOut, Home,
  Settings, FileText, BookOpen, Tag, Palette, Image, Search,
  Layout, Layers, Receipt, MessageCircle, Loader2, Phone, RefreshCw,
} from 'lucide-react';
import { adminSignOut, useAdminSession } from '@/lib/adminAuth';
import { Button } from '@/components/ui/button';
import SEO from '@/components/SEO';
import ThemeToggle from '@/components/ThemeToggle';

const links = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/page-builder', label: 'Page Builder', icon: Layout },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: Receipt },
  { to: '/admin/leads', label: 'Leads', icon: MessageCircle },
  { to: '/admin/popup-numbers', label: 'Popup Numbers', icon: Phone },
  { to: '/admin/blogs', label: 'Blogs', icon: BookOpen },
  { to: '/admin/pages', label: 'Pages (Hero/About)', icon: FileText },
  { to: '/admin/settings', label: 'Site Settings', icon: Settings },
  { to: '/admin/theme', label: 'Theme', icon: Palette },
  { to: '/admin/theme-presets', label: 'Theme Presets', icon: Layers },
  { to: '/admin/media', label: 'Media Library', icon: Image },
  { to: '/admin/brand-rules', label: 'Brand Logo Rules', icon: Tag },
  { to: '/admin/catalog-sync', label: 'Catalog Sync', icon: RefreshCw },
  { to: '/admin/seo', label: 'SEO Audit', icon: Search },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
];

const AdminLayout = ({ children, title }: { children: ReactNode; title: string }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { loading, session, isAdmin } = useAdminSession();

  useEffect(() => {
    if (loading) return;
    if (!session || !isAdmin) navigate('/admin', { replace: true });
  }, [loading, session, isAdmin, navigate]);

  const onLogout = async () => {
    await adminSignOut();
    navigate('/admin', { replace: true });
  };

  if (loading || !session || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-background flex">
      <SEO title={`${title} – Admin`} description="Dreamstar Solution admin panel" noindex />
      <aside className="w-64 border-r border-border bg-card/50 flex flex-col">
        <div className="p-6 border-b border-border">
          <Link to="/admin/dashboard" className="font-display text-xl font-bold">
            <span className="inline-flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-7 h-7" aria-hidden="true" />
              <span className="text-foreground">Dream</span>
              <span style={{ color: '#F97316' }}>Star</span>
            </span>
            <div className="text-xs font-normal text-muted-foreground mt-1">Admin Panel</div>
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {links.map((l) => {
            const active = location.pathname === l.to;
            const Icon = l.icon;
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-primary/20 text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <Icon className="w-4 h-4" />
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-border space-y-2">
          <Link to="/" className="block">
            <Button variant="outline" size="sm" className="w-full">
              <Home className="w-4 h-4 mr-2" />
              View Site
            </Button>
          </Link>
          <Button variant="ghost" size="sm" className="w-full" onClick={onLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <div className="p-8 max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8 gap-4">
            <h1 className="font-display text-3xl font-bold">{title}</h1>
            <ThemeToggle />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;

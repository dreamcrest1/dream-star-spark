import { useEffect, useState } from 'react';
import { Menu, X, ShoppingBag, User, Lock, Package, LogOut, Search } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import ThemeToggle from '@/components/ThemeToggle';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const { settings } = useSiteSettings();
  const { count, openCart } = useCart();
  const { user, signOut } = useAuth();
  const location = useLocation();
  const header = settings.header || {};
  const navLinks: Array<{ name: string; href: string }> = header.navLinks || [];

  useEffect(() => setSheetOpen(false), [location.pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={[
        'fixed top-0 left-0 right-0 z-50 transition-colors duration-200',
        scrolled
          ? 'bg-background/85 backdrop-blur-md border-b border-border'
          : 'bg-transparent border-b border-transparent',
      ].join(' ')}
    >
      <div className="max-w-7xl mx-auto h-14 px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2 min-w-0" aria-label="Home">
          {/* Logo icon placeholder */}
          <span className="inline-flex items-center justify-center w-6 h-6" aria-hidden="true" />
          <span className="font-display text-lg font-bold tracking-tight">
            <span className="text-foreground">{header.logoTextPink || 'Dream'}</span>
            <span style={{ color: '#F97316' }}>{header.logoTextCyan || 'Star'}</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.href}
              end={link.href === '/'}
              className={({ isActive }) =>
                [
                  'relative px-3 py-2 text-sm font-medium rounded-md transition-colors',
                  isActive
                    ? 'text-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                ].join(' ')
              }
            >
              {({ isActive }) => (
                <>
                  {link.name}
                  {isActive && (
                    <span className="absolute left-3 right-3 -bottom-0.5 h-0.5 bg-primary rounded-full" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <Link
            to="/products"
            aria-label="Search products"
            className="hidden sm:inline-flex items-center justify-center min-h-11 min-w-11 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Search className="w-5 h-5" />
          </Link>

          <ThemeToggle />



          <button
            onClick={openCart}
            aria-label="Open cart"
            className="relative inline-flex items-center justify-center min-h-11 min-w-11 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ShoppingBag className="w-5 h-5" />
            {count > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[1.1rem] h-[1.1rem] px-1 bg-primary text-primary-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                {count}
              </span>
            )}
          </button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  aria-label="Account menu"
                  className="inline-flex items-center justify-center min-h-11 min-w-11 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <User className="w-5 h-5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <div className="px-2 py-1.5 text-xs text-muted-foreground truncate">
                  {user.email}
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/my-orders"><Package className="w-4 h-4 mr-2" /> My Orders</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOut}>
                  <LogOut className="w-4 h-4 mr-2" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link
              to="/auth"
              aria-label="Sign in"
              className="inline-flex items-center justify-center min-h-11 min-w-11 text-muted-foreground hover:text-foreground transition-colors"
            >
              <User className="w-5 h-5" />
            </Link>
          )}

          <Link
            to="/admin"
            aria-label="Admin"
            className="hidden lg:inline-flex items-center justify-center min-h-11 min-w-11 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Lock className="w-4 h-4" />
          </Link>

          {/* Mobile menu */}
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <button
                aria-label="Open menu"
                className="md:hidden inline-flex items-center justify-center min-h-11 min-w-11 text-foreground"
              >
                <Menu className="w-6 h-6" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full max-w-sm p-0 bg-background border-l border-border">
              <div className="h-14 px-4 flex items-center justify-between border-b border-border">
                <span className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight">
                  <span className="inline-flex items-center justify-center w-6 h-6" aria-hidden="true" />
                  <span className="text-foreground">Dream</span>
                  <span style={{ color: '#F97316' }}>Star</span>
                </span>
                <button
                  aria-label="Close menu"
                  onClick={() => setSheetOpen(false)}
                  className="inline-flex items-center justify-center min-h-11 min-w-11 text-muted-foreground"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="p-4 flex flex-col">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.name}
                    to={link.href}
                    end={link.href === '/'}
                    className={({ isActive }) =>
                      [
                        'px-3 py-3 rounded-md text-base font-medium transition-colors',
                        isActive
                          ? 'bg-secondary text-foreground'
                          : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                      ].join(' ')
                    }
                  >
                    {link.name}
                  </NavLink>
                ))}
                <div className="my-3 border-t border-border" />
                <Link to="/my-orders" className="px-3 py-3 rounded-md text-base font-medium text-muted-foreground hover:bg-secondary hover:text-foreground">
                  My Orders
                </Link>
                {!user && (
                  <Link to="/auth" className="px-3 py-3 rounded-md text-base font-medium text-muted-foreground hover:bg-secondary hover:text-foreground">
                    Sign in
                  </Link>
                )}
                <Link to="/admin" className="px-3 py-3 rounded-md text-base font-medium text-muted-foreground hover:bg-secondary hover:text-foreground">
                  Admin
                </Link>
                <div className="my-3 border-t border-border" />
                <ThemeToggle label className="px-3 justify-start w-full hover:bg-secondary" />
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Navbar;

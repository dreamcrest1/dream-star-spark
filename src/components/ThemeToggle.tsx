import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

interface ThemeToggleProps {
  className?: string;
  label?: boolean;
}

/**
 * Minimal light/dark toggle. Uses next-themes for persistence.
 * SSR-safe: renders a placeholder until mounted to avoid hydration mismatch.
 */
const ThemeToggle = ({ className = '', label = false }: ThemeToggleProps) => {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const current = mounted ? (resolvedTheme || theme) : 'light';
  const isDark = current === 'dark';

  const toggle = () => setTheme(isDark ? 'light' : 'dark');

  const base =
    'inline-flex items-center justify-center gap-2 min-h-11 min-w-11 rounded-md text-muted-foreground hover:text-foreground transition-colors';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className={`${base} ${className}`}
    >
      {mounted ? (
        isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />
      ) : (
        <Sun className="w-5 h-5 opacity-0" />
      )}
      {label && (
        <span className="text-sm font-medium">
          {isDark ? 'Light mode' : 'Dark mode'}
        </span>
      )}
    </button>
  );
};

export default ThemeToggle;

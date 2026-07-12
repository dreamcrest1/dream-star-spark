/**
 * ThemeInjector — intentionally a no-op after the minimal theme overhaul.
 *
 * Previously this read legacy `settings.theme.neonPink/Cyan/Purple/Orange`
 * from admin site-settings and pushed them onto :root, which conflicted with
 * the new single-accent design tokens defined in `index.css`.
 *
 * Kept as a component so imports don't break; if per-tenant theming is
 * revived later, wire it back through the new token names.
 */
const ThemeInjector = () => null;
export default ThemeInjector;

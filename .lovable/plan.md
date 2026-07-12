
# Visual Theme Overhaul — Minimal Professional Dark Mode

Complete visual redesign. **Zero functional changes** — cart, checkout, PayPur, auth, orders, subscription tracking, admin, and AI Concierge stay wired exactly as they are. Every edit is CSS tokens, className swaps, layout/structure, and lightweight refactors of purely presentational components.

---

## 1. New Design System (foundation — do first)

**`src/index.css` — rebuild tokens**
- Background: near-black neutral (`hsl(220 15% 7%)`), not deep purple.
- Foreground: soft off-white (`hsl(210 15% 92%)`).
- Single accent: refined electric blue (`hsl(217 91% 60%)`) used for `--primary`, `--ring`, links, primary CTA. All other neon vars kept as aliases that resolve to muted neutrals so legacy classes don't visually explode during migration.
- Neutral gray scale for `--card`, `--muted`, `--border`, `--secondary`.
- Semantic: `--success` (emerald), `--destructive` (refined red), `--warning` (amber) — all desaturated.
- Delete/neutralize: `.scanlines`, `.chrome-text`, glitch keyframes, heavy multi-layer glows, gradient grid background utilities. Replace with a single very-subtle radial background at most.
- Legacy neon aliases `--neon-pink/-cyan/-purple/-orange` remap to `--primary`, `--foreground`, `--muted-foreground` so unmigrated components still render sensibly.
- Add `@media (hover: none)` guards for cursor-following effects.

**`tailwind.config.ts`**
- Fonts: `display: Manrope`, `body: Inter`, `accent: Manrope` (drop Orbitron/Audiowide/Exo/Rajdhani/Audiowide).
- Update `index.html` Google Fonts link to Inter + Manrope.
- Keep `neon.*` color keys mapped to the new remapped vars for backward compat.
- Simpler `boxShadow` scale (`subtle`, `soft`, `glow-primary` only).
- Drop shimmer/glitch keyframes; keep `fade-in`, `scale-in`.

## 2. Global Behavior Tweaks

- **`CursorTrail`**: early-return on `matchMedia('(hover: none), (pointer: coarse)')` or `prefers-reduced-motion`.
- **`InteractiveBackground` / `InteractiveElements`**: render nothing below `md` breakpoint; reduce particle count/opacity globally.
- **`Mascot`, `StickmanMascot`, `FloatingGame`, `MusicToggle`**: hide by default. Add a new tiny `FunCorner` FAB (single small circular button, bottom-left) that toggles a compact popover exposing music toggle, mascot trivia, and mini-games — one discoverable easter egg instead of four persistent overlays. All four existing components continue to exist and function; only their mount point changes.

## 3. Navbar (reference component)

- Sticky, thin (56px), `backdrop-blur` on subtle border-bottom.
- Desktop: logo left, minimal text links center, cart + account icons right.
- Mobile: logo left, cart + account + hamburger right. Hamburger opens a full-height sheet (shadcn `Sheet`) with 48px tap targets.
- Active-link indicator: 2px underline in accent, no glow.

## 4. Hero + Interactive Product Showcase

New component `src/components/ProductShowcase.tsx`:
- Curated list of ~12 brand logos (Netflix, Prime, Hotstar, ChatGPT, Canva, Spotify, YouTube Premium, Adobe, Grammarly, Notion, Perplexity, Midjourney) with target routes.
- **Desktop**: slow-rotating circular orbit (CSS transforms + `requestAnimationFrame`, paused on hover, links open product pages). Elegant, monochrome-tinted logo tiles on dark cards, no neon.
- **Mobile**: horizontally auto-scrolling logo strip (CSS marquee), swipeable, tap to navigate.
- Honors `prefers-reduced-motion` → static grid fallback.
- Lazy-loaded via `React.lazy` + `Suspense`.

New `Hero.tsx`:
- Remove video background + neon grid overlay.
- Layout: headline (Manrope, ~48px desktop / 32px mobile), one supporting line, one primary CTA, one ghost secondary CTA, `ProductShowcase` beneath on desktop / above the CTAs on mobile per breakpoint.
- Above-the-fold on mobile: headline + sub + primary CTA only; showcase appears just below fold.

## 5. Component Migration Pass

Files touched (className swaps only, no logic changes):

- `ProductCard.tsx` — remove scanlines/gradient overlays, replace neon border-hover with subtle `border-border → border-primary/40` + soft shadow. Image-forward, more padding.
- `Footer.tsx` — clean 4-column grid on desktop, stacked on mobile, muted text, keep PayPur SVG line, optional faint grid texture here as signature.
- `CartDrawer.tsx` — full-screen `Sheet` on mobile (`w-full sm:max-w-md`), 48px controls.
- `CheckoutDialog.tsx` — full-screen on mobile (`h-dvh sm:h-auto`), stacked fields.
- `Categories.tsx`, `CategoryCard.tsx`, `FeaturedProducts.tsx`, `BlogSection.tsx`, `About.tsx` — token/typography migration, remove neon-text classes.
- `AiTools.tsx`, `AiToolDetail.tsx`, `Products.tsx`, `ProductDetail.tsx`, `Categories.tsx`, `Blog.tsx`, `BlogPost.tsx`, `Contact.tsx`, `Terms.tsx`, `Auth.tsx`, `MyOrders.tsx`, `PaymentSuccess.tsx`, `PaymentFailure.tsx`, `ResetPassword.tsx`, `NotFound.tsx` — same pass: typography, spacing, remove hardcoded neon utilities, ensure mobile padding.
- `admin/*` pages — swap neon accents to new tokens; keep layout logic.
- `BuyNowButton`, `AddToCartButton` — new default styling using `--primary` and neutral outline variant. Keep API identical.
- `WhatsAppButton` — recolor to subtle emerald + accent shadow, keep position.

`rg` sweep for `text-neon-`, `bg-neon-`, `border-neon-`, `shadow-glow`, `neon-text`, `chrome-text`, `scanlines`, `font-display`/`font-accent` uses to enumerate exact call sites, then batch-migrate.

## 6. Fun-Factor Consolidation

New `src/components/FunCorner.tsx`:
- Single 44px FAB, bottom-left, `bg-card border` + tiny sparkle icon.
- Click opens `Popover` containing `<MusicToggle />`, a "Say hi to mascot" toggle mounting `Mascot`/`StickmanMascot` briefly, and "Games" opening `FloatingGame`.
- All four legacy components stay in the tree conditionally, gated by FunCorner state — no functional loss.
- Removed from default mount in `App.tsx` / `Index.tsx`.

## 7. Accessibility & Mobile Rules

- All icon-only buttons get `aria-label`.
- Tap targets: min `min-h-11 min-w-11`.
- `main` element used exactly once per route.
- `text-muted-foreground` replaces low-contrast custom grays.
- Forms use shadcn defaults with `text-base` on mobile to prevent iOS zoom.

## 8. What Explicitly Does NOT Change

- `CartContext`, `AuthContext`, `useProducts`, `useSiteSettings`, `useBrandRules`, `parseDuration`, `aiToolContent`, `homeLayout`.
- `supabase/functions/paypur-init`, `paypur-callback`, `concierge`, `ai-assist`.
- Any DB schema, RLS, migrations.
- Routes in `App.tsx` (only provider order untouched).
- Admin logic, analytics tracking, SEO component API.

## 9. Order of Execution

1. Update `index.html` fonts, `tailwind.config.ts`, `src/index.css` (tokens + kill noise + legacy aliases).
2. Rebuild `Navbar`, `Hero` + new `ProductShowcase`, `Footer`, `ProductCard` as the reference set — verify homepage looks right.
3. Add `FunCorner`, remove persistent mounts of Mascot/FloatingGame/MusicToggle/CursorTrail from `Index.tsx` and other pages.
4. `rg` sweep and batch-migrate remaining pages/components.
5. Admin pass.
6. Mobile QA via Playwright screenshots at 375×812 for homepage, products, product detail, cart drawer open, checkout dialog open, auth, my-orders.

## Deliverable

A cohesive, minimal, professional dark theme applied site-wide, mobile-first, with all existing functionality intact and the playful elements preserved as a discoverable easter egg.

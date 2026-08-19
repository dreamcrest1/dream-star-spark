import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock, Instagram, Youtube } from 'lucide-react';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { seoCategories } from '@/lib/seoCategories';

const Footer = forwardRef<HTMLElement>((_, ref) => {
  const { settings } = useSiteSettings();
  const header = settings.header || {};
  const footer = settings.footer || {};
  const contact = settings.contact || {};
  const social = settings.social || {};

  const quickLinks = (header.navLinks || []).filter((l: any) => l.href !== '/');

  return (
    <footer ref={ref} className="relative mt-20 border-t border-border">
      {/* subtle signature grid — used only here */}
      <div aria-hidden className="absolute inset-0 grid-bg-subtle opacity-[0.15] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2 mb-4">
              <span className="inline-flex items-center justify-center w-7 h-7" aria-hidden="true" />
              <span className="font-display text-xl font-bold tracking-tight">
                <span className="text-foreground">{header.logoTextPink || 'Dream'}</span>
                <span style={{ color: '#F97316' }}>{header.logoTextCyan || 'Star'}</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs">
              {footer.tagline}
              {footer.customers ? ` Serving ${footer.customers} happy customers since ${footer.founded}.` : ''}
            </p>
            <div className="flex gap-2 mt-5">
              {social.instagram && (
                <a href={social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"
                  className="w-10 h-10 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/60 transition-colors">
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {social.whatsapp && (
                <a href={social.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"
                  className="w-10 h-10 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/60 transition-colors">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884" />
                  </svg>
                </a>
              )}
              {social.youtube && (
                <a href={social.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube"
                  className="w-10 h-10 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/60 transition-colors">
                  <Youtube className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-display font-semibold text-sm text-foreground mb-4">Explore</h4>
            <ul className="space-y-2.5">
              {quickLinks.map((link: any) => (
                <li key={link.name}>
                  <Link to={link.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-sm text-foreground mb-4">Categories</h4>
            <ul className="space-y-2.5">
              {seoCategories.map((c) => (
                <li key={c.slug}>
                  <Link to={`/${c.slug}`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-sm text-foreground mb-4">Support</h4>
            <ul className="space-y-2.5">
              <li><Link to="/group-buy-tools" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Group buy tools</Link></li>
              <li><Link to="/contact" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Contact</Link></li>
              <li><Link to="/terms" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Terms</Link></li>
              <li><Link to="/blog" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Blog</Link></li>
              <li><Link to="/my-orders" className="text-sm text-muted-foreground hover:text-foreground transition-colors">My orders</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-sm text-foreground mb-4">Contact</h4>
            <ul className="space-y-3">
              {contact.email && (
                <li className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <a href={`mailto:${contact.email}`} className="text-sm text-muted-foreground hover:text-foreground transition-colors break-all">
                    {contact.email}
                  </a>
                </li>
              )}
              {contact.mainPhone && (
                <li className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <a href={`tel:${String(contact.mainPhone).replace(/\s/g, '')}`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    {contact.mainPhone}
                  </a>
                </li>
              )}
              {contact.fullAddress && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-muted-foreground">{contact.fullAddress}</span>
                </li>
              )}
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                <span className="text-sm text-muted-foreground">Support hours: Mon–Sun, 9:00 AM – 9:00 PM IST</span>
              </li>
            </ul>
          </div>
        </div>

        {/* PayPur */}
        <div className="mt-12 pt-6 border-t border-border">
          <a
            href="https://upi.paypur.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-4 py-2.5 rounded-lg border border-border bg-card hover:border-primary/40 transition-colors"
          >
            <img
              src="https://upi.paypur.in/style/paypur.svg"
              alt="PayPur"
              loading="lazy"
              className="h-6 w-auto"
            />
            <div className="text-left">
              <div className="text-xs font-semibold text-foreground">
                World's India First UPI Payment Gateway — <span className="text-primary">PayPur</span>
              </div>
            </div>
          </a>
        </div>

        <div className="mt-8 pt-6 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs text-muted-foreground text-center sm:text-left">
            {footer.copyright || '© 2026 Dreamstar Solution. All rights reserved.'}
          </p>
          {footer.poweredBy && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Powered by</span>
              <a href={footer.poweredByUrl || '#'} target="_blank" rel="noopener noreferrer" className="font-semibold text-foreground hover:text-primary transition-colors">
                {footer.poweredBy}
              </a>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';
export default Footer;

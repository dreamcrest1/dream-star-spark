import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Instagram, Youtube } from 'lucide-react';
import { useSiteSettings } from '@/hooks/useSiteSettings';

const Footer = forwardRef<HTMLElement>((_, ref) => {
  const { settings } = useSiteSettings();
  const header = settings.header || {};
  const footer = settings.footer || {};
  const contact = settings.contact || {};
  const social = settings.social || {};

  const quickLinks = (header.navLinks || []).filter((l: any) => l.href !== '/');

  return (
    <footer ref={ref} className="relative pt-20 pb-8 px-4">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-neon-pink to-transparent" />

      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10 mb-16">
          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Link to="/" className="inline-block mb-4">
              <span className="font-display text-2xl font-bold">
                <span className="text-neon-pink neon-text">{header.logoTextPink || 'DREAM'}</span>
                <span className="text-neon-cyan neon-text-cyan">{header.logoTextCyan || 'STAR'}</span>
              </span>
            </Link>
            <p className="text-muted-foreground font-body mb-6">
              {footer.tagline}. Serving {footer.customers} happy customers since {footer.founded}.
            </p>
            <div className="flex gap-4">
              {social.instagram && (
                <motion.a
                  href={social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1, y: -2 }}
                  className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center hover:shadow-lg hover:shadow-pink-500/30 transition-all group"
                >
                  <Instagram className="w-5 h-5 text-white" />
                </motion.a>
              )}
              {social.whatsapp && (
                <motion.a
                  href={social.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1, y: -2 }}
                  className="w-10 h-10 rounded-lg bg-[#25D366] flex items-center justify-center hover:shadow-lg hover:shadow-green-500/30 transition-all group"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 text-white fill-current">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                </motion.a>
              )}
              {social.youtube && (
                <motion.a
                  href={social.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1, y: -2 }}
                  className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center hover:shadow-lg hover:shadow-red-500/30 transition-all group"
                >
                  <Youtube className="w-5 h-5 text-white" />
                </motion.a>
              )}
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <h4 className="font-display font-bold text-lg mb-4">Quick Links</h4>
            <ul className="space-y-3">
              {quickLinks.map((link: any) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-muted-foreground font-body hover:text-neon-cyan transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Support */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <h4 className="font-display font-bold text-lg mb-4">Support</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/contact" className="text-muted-foreground font-body hover:text-neon-cyan transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-muted-foreground font-body hover:text-neon-cyan transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/blog" className="text-muted-foreground font-body hover:text-neon-cyan transition-colors">
                  Blog
                </Link>
              </li>
            </ul>
          </motion.div>

          {/* Contact */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <h4 className="font-display font-bold text-lg mb-4">Contact Us</h4>
            <ul className="space-y-4">
              {contact.email && (
                <li className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-neon-cyan flex-shrink-0 mt-0.5" />
                  <a
                    href={`mailto:${contact.email}`}
                    className="text-muted-foreground font-body hover:text-neon-cyan transition-colors"
                  >
                    {contact.email}
                  </a>
                </li>
              )}
              {contact.mainPhone && (
                <li className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-neon-cyan flex-shrink-0 mt-0.5" />
                  <a
                    href={`tel:${String(contact.mainPhone).replace(/\s/g, '')}`}
                    className="text-muted-foreground font-body hover:text-neon-cyan transition-colors"
                  >
                    {contact.mainPhone}
                  </a>
                </li>
              )}
              {contact.fullAddress && (
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-neon-cyan flex-shrink-0 mt-0.5" />
                  <span className="text-muted-foreground font-body">{contact.fullAddress}</span>
                </li>
              )}
            </ul>
          </motion.div>
        </div>

        {/* Payment Partner */}
        <div className="pt-8 border-t border-border/50">
          <a
            href="https://upi.paypur.in"
            target="_blank"
            rel="noopener noreferrer"
            className="mx-auto max-w-md flex flex-col sm:flex-row items-center justify-center gap-4 px-6 py-4 rounded-2xl glass-card border border-neon-cyan/30 hover:border-neon-cyan/60 transition-colors group"
          >
            <img
              src="https://upi.paypur.in/style/paypur.svg"
              alt="PayPur — World's India First UPI Payment Gateway"
              loading="lazy"
              className="h-10 w-auto drop-shadow-[0_0_8px_hsl(var(--neon-cyan)/0.4)] group-hover:scale-105 transition-transform"
            />
            <div className="text-center sm:text-left">
              <div className="font-display text-sm font-bold tracking-wider">
                <span className="text-neon-cyan neon-text-cyan">World's India First</span>
              </div>
              <div className="font-body text-xs text-muted-foreground">
                UPI Payment Gateway — <span className="text-neon-pink font-bold">PayPur</span>
              </div>
            </div>
          </a>
        </div>

        {/* Bottom */}
        <div className="pt-6 mt-6 border-t border-border/50">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground font-body text-center md:text-left">
              {footer.copyright || '© 2026 Dreamstar Solution. All rights reserved.'}
            </p>
            {footer.poweredBy && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground font-body">Powered by</span>
                <a
                  href={footer.poweredByUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-display text-neon-pink hover:text-neon-cyan transition-colors"
                >
                  {footer.poweredBy}
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';

export default Footer;

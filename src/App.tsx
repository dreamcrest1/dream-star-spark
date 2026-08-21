import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { ThemeProvider } from "next-themes";
import Index from "./pages/Index";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Categories from "./pages/Categories";
import Contact from "./pages/Contact";
import Terms from "./pages/Terms";
import Blog from "./pages/Blog";
import AiTools from "./pages/AiTools";
import AiToolDetail from "./pages/AiToolDetail";
import BlogPost from "./pages/BlogPost";
import NotFound from "./pages/NotFound";
import CategoryLanding from "./pages/CategoryLanding";
import GroupBuyTools from "./pages/GroupBuyTools";
import AlternativePage from "./pages/AlternativePage";
import { altPages } from "./lib/altPages";
import { seoCategories } from "./lib/seoCategories";
import WhatsAppButton from "./components/WhatsAppButton";
import AiConcierge from "./components/AiConcierge";
import CursorTrail from "./components/CursorTrail";
import FunCorner from "./components/FunCorner";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminPages from "./pages/admin/AdminPages";
import AdminBlogs from "./pages/admin/AdminBlogs";
import AdminBlogEditor from "./pages/admin/AdminBlogEditor";
import AdminBrandRules from "./pages/admin/AdminBrandRules";
import AdminTheme from "./pages/admin/AdminTheme";
import AdminThemePresets from "./pages/admin/AdminThemePresets";
import AdminMedia from "./pages/admin/AdminMedia";
import AdminSEO from "./pages/admin/AdminSEO";
import AdminPageBuilder from "./pages/admin/AdminPageBuilder";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminLeads from "./pages/admin/AdminLeads";
import AdminPopupNumbers from "./pages/admin/AdminPopupNumbers";
import AdminCatalogSync from "./pages/admin/AdminCatalogSync";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import MyOrders from "./pages/MyOrders";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentFailure from "./pages/PaymentFailure";
import { usePageTracking } from "./hooks/usePageTracking";
import ThemeInjector from "./components/ThemeInjector";
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import CartDrawer from "./components/CartDrawer";
import DiscountPopup from "./components/DiscountPopup";

const queryClient = new QueryClient();

const AppShell = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");
  const isCheckoutFlow = /^\/payment\/(success|failure)$/.test(location.pathname);
  usePageTracking();

  return (
    <>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/products" element={<Products />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/ai-tools" element={<AiTools />} />
        <Route path="/ai-tools/:id" element={<AiToolDetail />} />
        <Route path="/blog/:slug" element={<BlogPost />} />

        <Route path="/group-buy-tools" element={<GroupBuyTools />} />
        {altPages.map((p) => (
          <Route key={p.slug} path={`/${p.slug}`} element={<AlternativePage slugProp={p.slug} />} />
        ))}

        {/* SEO category landing pages */}
        {seoCategories.map((c) => (
          <Route key={c.slug} path={`/${c.slug}`} element={<CategoryLanding slugProp={c.slug} />} />
        ))}

        {/* Auth + customer */}
        <Route path="/auth" element={<Auth />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/my-orders" element={<MyOrders />} />
        <Route path="/payment/success" element={<PaymentSuccess />} />
        <Route path="/payment/failure" element={<PaymentFailure />} />

        {/* Admin */}
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/products" element={<AdminProducts />} />
        <Route path="/admin/orders" element={<AdminOrders />} />
        <Route path="/admin/leads" element={<AdminLeads />} />
        <Route path="/admin/popup-numbers" element={<AdminPopupNumbers />} />
        <Route path="/admin/catalog-sync" element={<AdminCatalogSync />} />
        <Route path="/admin/analytics" element={<AdminAnalytics />} />
        <Route path="/admin/settings" element={<AdminSettings />} />
        <Route path="/admin/pages" element={<AdminPages />} />
        <Route path="/admin/blogs" element={<AdminBlogs />} />
        <Route path="/admin/blogs/new" element={<AdminBlogEditor />} />
        <Route path="/admin/blogs/:id" element={<AdminBlogEditor />} />
        <Route path="/admin/brand-rules" element={<AdminBrandRules />} />
        <Route path="/admin/theme" element={<AdminTheme />} />
        <Route path="/admin/theme-presets" element={<AdminThemePresets />} />
        <Route path="/admin/media" element={<AdminMedia />} />
        <Route path="/admin/seo" element={<AdminSEO />} />
        <Route path="/admin/page-builder" element={<AdminPageBuilder />} />

        <Route path="*" element={<NotFound />} />
      </Routes>

      {/* Cart drawer + subtle cursor trail available everywhere except admin */}
      {!isAdminRoute && <CartDrawer />}
      {!isAdminRoute && !isCheckoutFlow && <CursorTrail />}

      {/* Persistent utilities — WhatsApp is a business necessity, AiConcierge is the assistant.
          Mascot / Music / Games are now folded into FunCorner as a single easter-egg FAB. */}
      {!isAdminRoute && !isCheckoutFlow && (
        <>
          <WhatsAppButton />
          <AiConcierge />
          <FunCorner />
          <DiscountPopup />
        </>
      )}
    </>
  );
};

const App = () => (
  <HelmetProvider>
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
    >
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AuthProvider>
              <CartProvider>
                <ThemeInjector />
                <AppShell />
              </CartProvider>
            </AuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </HelmetProvider>
);

export default App;

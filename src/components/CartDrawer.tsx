import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, CreditCard, Sparkles } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import CheckoutDialog from '@/components/CheckoutDialog';
import { useDiscount } from '@/hooks/useDiscount';

const CartDrawer = () => {
  const { items, isOpen, closeCart, removeItem, setQty, subtotal, count } = useCart();
  const { discount, applyTo } = useDiscount();
  const discountedSubtotal = applyTo(subtotal);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  // Signal to LeadCapturePopup to hold off while the cart drawer is open.
  useEffect(() => {
    if (isOpen) document.body.dataset.checkoutOpen = '1';
    else if (!checkoutOpen) delete document.body.dataset.checkoutOpen;
  }, [isOpen, checkoutOpen]);

  return (
    <>
      <Sheet open={isOpen} onOpenChange={(v) => (v ? null : closeCart())}>
        <SheetContent className="w-full sm:max-w-md h-dvh flex flex-col p-0 bg-background border-l border-border">
          <SheetHeader className="p-5 border-b border-border">
            <SheetTitle className="font-display text-lg flex items-center gap-2 text-foreground">
              <ShoppingBag className="w-5 h-5 text-primary" />
              Your cart
              {count > 0 && (
                <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/30">
                  {count} item{count === 1 ? '' : 's'}
                </span>
              )}
            </SheetTitle>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-5">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-16">
                <ShoppingBag className="w-12 h-12 text-muted-foreground/40" />
                <p className="font-display text-lg">Your cart is empty</p>
                <p className="text-sm text-muted-foreground">
                  Add some AI tools, OTT plans or software to get started.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {items.map((item) => (
                  <li
                    key={item.key}
                    className="flex gap-3 p-3 rounded-xl glass-card border border-border/40"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 rounded-lg object-cover border border-border/40 bg-deep-purple flex-shrink-0"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-primary/10 border border-primary/30 flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-accent text-sm line-clamp-2 mb-1">{item.name}</p>
                      <p className="text-primary font-display text-sm font-bold">
                        {discount ? (
                          <>
                            ₹{applyTo(item.price).toLocaleString()}{' '}
                            <span className="text-[10px] text-muted-foreground line-through font-normal">
                              ₹{item.price.toLocaleString()}
                            </span>
                          </>
                        ) : (
                          <>₹{item.price.toLocaleString()}</>
                        )}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center border border-border/60 rounded-md overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setQty(item.key, item.qty - 1)}
                            className="p-1.5 hover:bg-muted transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-3 text-sm font-mono">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => setQty(item.key, item.qty + 1)}
                            className="p-1.5 hover:bg-muted transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          className="p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {items.length > 0 && (
            <div className="p-5 border-t border-border/50 space-y-3 bg-card/40">
              {discount && (
                <div className="flex items-center gap-2 text-xs text-primary bg-primary/10 border border-primary/20 rounded-lg px-3 py-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span className="font-semibold">{discount.pct}% OFF</span>
                  <span className="text-muted-foreground">applied ({discount.code})</span>
                </div>
              )}
              <div className="flex items-baseline justify-between">
                <span className="font-body text-sm text-muted-foreground">Subtotal</span>
                <span className="font-display text-2xl text-primary">
                  ₹{discountedSubtotal.toLocaleString()}
                  {discount && (
                    <span className="ml-2 text-sm text-muted-foreground line-through font-normal">
                      ₹{subtotal.toLocaleString()}
                    </span>
                  )}
                </span>
              </div>
              <Button
                onClick={() => setCheckoutOpen(true)}
                className="w-full bg-gradient-to-r from-primary via-primary to-primary text-white font-display uppercase tracking-wider hover:opacity-90"
              >
                <CreditCard className="w-4 h-4 mr-2" />
                Checkout via UPI
              </Button>
              <p className="text-[10px] text-center text-muted-foreground">
                Secure UPI payment via PayPur • Activation on WhatsApp after payment
              </p>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <CheckoutDialog
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        onStarted={() => {
          setCheckoutOpen(false);
          closeCart();
        }}
      />
    </>
  );
};

export default CartDrawer;

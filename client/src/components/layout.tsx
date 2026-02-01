import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { 
  ShoppingBag, 
  User, 
  Menu, 
  X, 
  LogOut, 
  ShieldCheck, 
  Instagram, 
  Facebook, 
  Twitter,
  Heart
} from "lucide-react";
import { useState, useEffect } from "react";
import { CartDrawer } from "./cart-drawer";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { items, toggleCart } = useCart();
  const [location] = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col font-sans bg-background text-foreground">
      {/* Announcement Bar */}
      <div className="bg-foreground text-background text-xs py-2 text-center tracking-widest uppercase font-medium">
        Free Shipping on Orders Over $250
      </div>

      {/* Navigation */}
      <header
        className={cn(
          "sticky top-0 z-50 w-full transition-all duration-300 border-b border-border/40",
          isScrolled ? "bg-background/95 backdrop-blur-md shadow-sm" : "bg-background"
        )}
      >
        <div className="container-luxury flex h-20 items-center justify-between">
          {/* Mobile Menu Trigger */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] sm:w-[400px]">
              <div className="flex flex-col gap-8 mt-10">
                <Link href="/" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-serif">Radha Swami</Link>
                <nav className="flex flex-col gap-4">
                  <Link href="/" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium hover:text-primary transition-colors">Home</Link>
                  <Link href="/shop" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium hover:text-primary transition-colors">Shop All</Link>
                  <Link href="/shop?category=Necklace" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium hover:text-primary transition-colors">Necklaces</Link>
                  <Link href="/shop?category=Ring" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium hover:text-primary transition-colors">Rings</Link>
                  <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium hover:text-primary transition-colors">About Us</Link>
                </nav>
              </div>
            </SheetContent>
          </Sheet>

          {/* Desktop Nav Links (Left) */}
          <nav className="hidden md:flex gap-8 items-center">
            <Link href="/shop" className="text-sm font-medium tracking-wide hover:text-primary transition-colors">SHOP</Link>
            <Link href="/shop?category=Necklace" className="text-sm font-medium tracking-wide hover:text-primary transition-colors">NECKLACES</Link>
            <Link href="/shop?category=Ring" className="text-sm font-medium tracking-wide hover:text-primary transition-colors">RINGS</Link>
          </nav>

          {/* Logo (Center) */}
          <div className="absolute left-1/2 -translate-x-1/2">
            <Link href="/" className="font-serif text-2xl md:text-3xl font-bold tracking-tight hover:opacity-80 transition-opacity">
              Radha Swami
            </Link>
          </div>

          {/* Actions (Right) */}
          <div className="flex items-center gap-2 md:gap-4">
            {user ? (
              <div className="flex items-center gap-2">
                <Link href="/wishlist">
                  <Button variant="ghost" size="icon" title="Wishlist" data-testid="button-wishlist">
                    <Heart className="h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/admin">
                  <Button variant="ghost" size="icon" title="Admin Dashboard">
                    <ShieldCheck className="h-5 w-5" />
                  </Button>
                </Link>
                <Button variant="ghost" size="icon" onClick={() => logout()} title="Logout">
                  <LogOut className="h-5 w-5" />
                </Button>
              </div>
            ) : (
              <Link href="/api/login">
                <Button variant="ghost" size="icon" data-testid="button-login">
                  <User className="h-5 w-5" />
                </Button>
              </Link>
            )}

            <Button variant="ghost" size="icon" onClick={toggleCart} className="relative">
              <ShoppingBag className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-[10px] font-bold text-white flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="bg-secondary pt-20 pb-10">
        <div className="container-luxury grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="space-y-4">
            <h4 className="font-serif text-xl font-bold">Radha Swami Jewelry</h4>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Crafting timeless elegance for the modern individual. Ethical sourcing, exquisite design, and unparalleled quality.
            </p>
            <div className="flex gap-4">
              <Instagram className="h-5 w-5 text-muted-foreground hover:text-primary cursor-pointer transition-colors" />
              <Facebook className="h-5 w-5 text-muted-foreground hover:text-primary cursor-pointer transition-colors" />
              <Twitter className="h-5 w-5 text-muted-foreground hover:text-primary cursor-pointer transition-colors" />
            </div>
          </div>
          
          <div>
            <h5 className="font-bold mb-6 tracking-wide text-sm uppercase">Shop</h5>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/shop" className="hover:text-primary transition-colors">All Jewelry</Link></li>
              <li><Link href="/shop?category=Necklace" className="hover:text-primary transition-colors">Necklaces</Link></li>
              <li><Link href="/shop?category=Earring" className="hover:text-primary transition-colors">Earrings</Link></li>
              <li><Link href="/shop?category=Ring" className="hover:text-primary transition-colors">Rings</Link></li>
              <li><Link href="/shop?category=Bracelet" className="hover:text-primary transition-colors">Bracelets</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold mb-6 tracking-wide text-sm uppercase">Support</h5>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">Contact Us</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Shipping & Returns</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Size Guide</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">FAQ</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Care Instructions</a></li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold mb-6 tracking-wide text-sm uppercase">Newsletter</h5>
            <p className="text-sm text-muted-foreground mb-4">Subscribe for exclusive drops and early access.</p>
            <div className="flex gap-2">
              <input 
                type="email" 
                placeholder="Your email" 
                className="bg-background border border-border px-3 py-2 text-sm w-full focus:outline-none focus:border-primary transition-colors"
              />
              <Button size="sm" className="rounded-none">Join</Button>
            </div>
          </div>
        </div>
        <div className="container-luxury border-t border-border pt-8 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Radha Swami Jewelry. All rights reserved.
        </div>
      </footer>

      <CartDrawer />
    </div>
  );
}

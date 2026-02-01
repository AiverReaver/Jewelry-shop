import { motion } from "framer-motion";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useProducts } from "@/hooks/use-products";
import { ProductCard } from "@/components/product-card";
import { ArrowRight, Gem, Shield, Truck } from "lucide-react";

export default function Home() {
  const { data: featuredProducts } = useProducts(); 
  // Ideally backend would support filtering by isFeatured via API, 
  // but for now we can slice the list if the API returns all. 
  // Or assuming the API list endpoint returns featured ones first or we filter client side.
  const displayProducts = featuredProducts?.slice(0, 4);

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative h-[90vh] w-full overflow-hidden bg-stone-900 text-white">
        {/* Unsplash image: Jewelry model, high fashion, gold necklace, dark moody lighting */}
        <img 
          src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=2070&auto=format&fit=crop" 
          alt="Luxury Jewelry" 
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        
        <div className="relative container-luxury h-full flex flex-col justify-center items-start">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-2xl space-y-6"
          >
            <h2 className="text-sm md:text-base tracking-[0.3em] uppercase text-primary font-medium">New Collection</h2>
            <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-medium leading-none tracking-tight">
              Timeless <br/> Elegance
            </h1>
            <p className="text-lg md:text-xl text-gray-300 font-light max-w-lg leading-relaxed">
              Discover our handcrafted collection of gold and gemstone jewelry, designed for those who appreciate the finer details.
            </p>
            <div className="pt-4 flex gap-4">
              <Link href="/shop">
                <Button size="lg" className="rounded-none px-8 py-6 text-base bg-primary hover:bg-primary/90 text-white border-none">
                  Shop Collection
                </Button>
              </Link>
              <Link href="/about">
                <Button size="lg" variant="outline" className="rounded-none px-8 py-6 text-base border-white text-white hover:bg-white hover:text-black bg-transparent">
                  Our Story
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-background border-b border-border">
        <div className="container-luxury grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col items-center text-center space-y-4 p-6">
            <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center text-primary mb-2">
              <Truck className="h-6 w-6" />
            </div>
            <h3 className="font-serif text-xl font-medium">Free Global Shipping</h3>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
              Complimentary shipping on all orders over $250. Securely packaged and insured.
            </p>
          </div>
          <div className="flex flex-col items-center text-center space-y-4 p-6 border-x-0 md:border-x border-border">
            <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center text-primary mb-2">
              <Shield className="h-6 w-6" />
            </div>
            <h3 className="font-serif text-xl font-medium">Lifetime Warranty</h3>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
              We stand by our craftsmanship. Every piece comes with a comprehensive lifetime warranty.
            </p>
          </div>
          <div className="flex flex-col items-center text-center space-y-4 p-6">
            <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center text-primary mb-2">
              <Gem className="h-6 w-6" />
            </div>
            <h3 className="font-serif text-xl font-medium">Ethically Sourced</h3>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
              Conflict-free diamonds and recycled gold. Luxury with a conscience.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24">
        <div className="container-luxury">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="font-serif text-4xl font-medium mb-3">Trending Now</h2>
              <p className="text-muted-foreground">Handpicked favorites from our latest drop.</p>
            </div>
            <Link href="/shop" className="group flex items-center gap-2 text-sm font-bold tracking-widest uppercase hover:text-primary transition-colors">
              View All <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
            {displayProducts ? (
              displayProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))
            ) : (
              // Loading Skeletons
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-4">
                  <div className="aspect-[4/5] bg-secondary animate-pulse" />
                  <div className="h-6 bg-secondary w-3/4 animate-pulse" />
                  <div className="h-4 bg-secondary w-1/2 animate-pulse" />
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Category Banner */}
      <section className="grid grid-cols-1 md:grid-cols-2 h-[600px]">
        <div className="relative group overflow-hidden">
          {/* Unsplash: Woman wearing gold rings */}
          <img 
            src="https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=2070&auto=format&fit=crop" 
            alt="Rings" 
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
            <h3 className="font-serif text-4xl mb-4">Rings</h3>
            <Link href="/shop?category=Ring">
              <Button variant="outline" className="border-white text-white hover:bg-white hover:text-black rounded-none min-w-[150px]">
                Explore
              </Button>
            </Link>
          </div>
        </div>
        <div className="relative group overflow-hidden">
          {/* Unsplash: Elegant gold necklace */}
          <img 
            src="https://images.unsplash.com/photo-1599643478518-17488fbbcd75?q=80&w=1974&auto=format&fit=crop" 
            alt="Necklaces" 
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
            <h3 className="font-serif text-4xl mb-4">Necklaces</h3>
            <Link href="/shop?category=Necklace">
              <Button variant="outline" className="border-white text-white hover:bg-white hover:text-black rounded-none min-w-[150px]">
                Explore
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Brand Story Snippet */}
      <section className="py-24 bg-secondary/30">
        <div className="container-luxury max-w-4xl text-center space-y-8">
          <span className="text-primary font-serif italic text-2xl">The Radha Swami Promise</span>
          <h2 className="font-serif text-4xl md:text-5xl font-medium leading-tight">
            "Jewelry that doesn't just accessorize, but radiates the beauty of the wearer."
          </h2>
          <div className="w-24 h-px bg-primary mx-auto" />
          <p className="text-muted-foreground leading-relaxed">
            Our atelier combines centuries-old techniques with modern aesthetics. 
            Each piece is a testament to the beauty of the natural world, 
            crafted with materials that are as durable as they are beautiful.
          </p>
          <Link href="/about">
            <Button variant="link" className="text-foreground hover:text-primary underline-offset-4">
              Read Our Full Story
            </Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
}

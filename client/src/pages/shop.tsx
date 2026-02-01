import { useState } from "react";
import { Layout } from "@/components/layout";
import { useProducts } from "@/hooks/use-products";
import { ProductCard } from "@/components/product-card";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useLocation } from "wouter";

export default function Shop() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const categoryParam = searchParams.get("category") || undefined;

  const [priceRange, setPriceRange] = useState([0, 5000]);
  const [metalFilters, setMetalFilters] = useState<string[]>([]);
  const [sort, setSort] = useState<'price_asc' | 'price_desc' | 'newest'>('newest');

  const { data: products, isLoading } = useProducts({
    category: categoryParam,
    minPrice: priceRange[0],
    maxPrice: priceRange[1],
    sort,
  });

  // Client-side metal filtering for now as API might not support multi-select array in one param easily
  const filteredProducts = products?.filter(p => 
    metalFilters.length === 0 || metalFilters.includes(p.metalType)
  );

  const toggleMetal = (metal: string) => {
    setMetalFilters(prev => 
      prev.includes(metal) ? prev.filter(m => m !== metal) : [...prev, metal]
    );
  };

  return (
    <Layout>
      <div className="bg-secondary/30 py-12 mb-8">
        <div className="container-luxury text-center">
          <h1 className="font-serif text-4xl font-medium mb-2">
            {categoryParam ? `${categoryParam}s` : "All Jewelry"}
          </h1>
          <p className="text-muted-foreground text-sm">
            {filteredProducts?.length || 0} items found
          </p>
        </div>
      </div>

      <div className="container-luxury grid grid-cols-1 lg:grid-cols-4 gap-12 pb-24">
        {/* Sidebar Filters */}
        <aside className="space-y-8 hidden lg:block">
          <div>
            <h3 className="font-serif text-lg font-medium mb-4">Category</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <a href="/shop" className={`block hover:text-primary ${!categoryParam ? 'text-foreground font-medium' : ''}`}>All</a>
              <a href="/shop?category=Necklace" className={`block hover:text-primary ${categoryParam === 'Necklace' ? 'text-foreground font-medium' : ''}`}>Necklaces</a>
              <a href="/shop?category=Ring" className={`block hover:text-primary ${categoryParam === 'Ring' ? 'text-foreground font-medium' : ''}`}>Rings</a>
              <a href="/shop?category=Earring" className={`block hover:text-primary ${categoryParam === 'Earring' ? 'text-foreground font-medium' : ''}`}>Earrings</a>
              <a href="/shop?category=Bracelet" className={`block hover:text-primary ${categoryParam === 'Bracelet' ? 'text-foreground font-medium' : ''}`}>Bracelets</a>
            </div>
          </div>
          
          <Separator />

          <div>
            <h3 className="font-serif text-lg font-medium mb-4">Metal</h3>
            <div className="space-y-3">
              {['Gold', 'Silver', 'Rose Gold', 'Platinum'].map((metal) => (
                <div key={metal} className="flex items-center space-x-2">
                  <Checkbox 
                    id={metal} 
                    checked={metalFilters.includes(metal)}
                    onCheckedChange={() => toggleMetal(metal)}
                  />
                  <label 
                    htmlFor={metal} 
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    {metal}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="font-serif text-lg font-medium mb-4">Price</h3>
            <Slider
              defaultValue={[0, 5000]}
              max={5000}
              step={100}
              value={priceRange}
              onValueChange={(val) => setPriceRange(val)}
              className="mb-4"
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>${priceRange[0]}</span>
              <span>${priceRange[1]}+</span>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-3">
          <div className="flex justify-between items-center mb-6">
            <span className="text-sm text-muted-foreground hidden md:block">
              Showing {filteredProducts?.length || 0} results
            </span>
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-sm font-medium">Sort by:</span>
              <Select value={sort} onValueChange={(val: any) => setSort(val)}>
                <SelectTrigger className="w-[180px] border-none bg-transparent focus:ring-0 text-right px-0">
                  <SelectValue placeholder="Sort order" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest Arrivals</SelectItem>
                  <SelectItem value="price_asc">Price: Low to High</SelectItem>
                  <SelectItem value="price_desc">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-4">
                  <div className="aspect-[4/5] bg-secondary animate-pulse" />
                  <div className="h-6 bg-secondary w-3/4 animate-pulse" />
                  <div className="h-4 bg-secondary w-1/2 animate-pulse" />
                </div>
              ))}
            </div>
          ) : filteredProducts?.length === 0 ? (
            <div className="text-center py-24">
              <p className="text-xl font-serif mb-2">No products found.</p>
              <p className="text-muted-foreground">Try adjusting your filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 animate-fade-in">
              {filteredProducts?.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

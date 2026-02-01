import { Link } from "wouter";
import { Product } from "@shared/schema";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { ShoppingBag } from "lucide-react";

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { addItem } = useCart();

  return (
    <div className={cn("group flex flex-col", className)}>
      <div className="relative aspect-[4/5] overflow-hidden bg-secondary mb-4">
        {/* Badge */}
        {product.isFeatured && (
          <span className="absolute top-2 left-2 z-20 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-1 tracking-widest uppercase">
            Featured
          </span>
        )}
        
        {/* Images with hover swap effect */}
        <Link href={`/product/${product.id}`}>
          <div className="w-full h-full cursor-pointer relative">
            <img 
              src={product.images[0]} 
              alt={product.name}
              className="w-full h-full object-cover transition-all duration-700 ease-in-out group-hover:scale-105"
            />
            {product.images[1] && (
              <img 
                src={product.images[1]} 
                alt={product.name}
                className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
            )}
            {/* Overlay */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300" />
          </div>
        </Link>

        {/* Quick Add Button */}
        <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 z-10">
          <Button 
            className="w-full bg-white/90 text-black hover:bg-white hover:text-primary shadow-sm backdrop-blur-sm border-none"
            onClick={(e) => {
              e.preventDefault();
              addItem(product);
            }}
          >
            <ShoppingBag className="w-4 h-4 mr-2" />
            Add to Bag
          </Button>
        </div>
      </div>

      <div className="space-y-1 text-center group-hover:opacity-80 transition-opacity">
        <h3 className="font-serif text-lg font-medium leading-tight">
          <Link href={`/product/${product.id}`} className="hover:text-primary transition-colors">
            {product.name}
          </Link>
        </h3>
        <p className="text-muted-foreground text-sm tracking-wide">
          {product.category} &middot; {product.metalType}
        </p>
        <p className="font-medium text-foreground mt-1">
          ${Number(product.price).toFixed(2)}
        </p>
      </div>
    </div>
  );
}

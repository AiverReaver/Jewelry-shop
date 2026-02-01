import { Link } from "wouter";
import { Product } from "@shared/schema";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { useAuth } from "@/hooks/use-auth";
import { ShoppingBag, Heart } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { WishlistItem } from "@shared/schema";

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { addItem } = useCart();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: wishlistItems } = useQuery<WishlistItem[]>({
    queryKey: ["/api/wishlist"],
    enabled: !!user,
  });

  const isInWishlist = wishlistItems?.some(item => item.productId === product.id);

  const addToWishlistMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/wishlist", { productId: product.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
    },
  });

  const removeFromWishlistMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/wishlist/${product.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
    },
  });

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      window.location.href = "/api/login";
      return;
    }
    if (isInWishlist) {
      removeFromWishlistMutation.mutate();
    } else {
      addToWishlistMutation.mutate();
    }
  };

  return (
    <div className={cn("group flex flex-col", className)} data-testid={`product-card-${product.id}`}>
      <div className="relative aspect-[4/5] overflow-hidden bg-secondary mb-4">
        {/* Wishlist Button */}
        <button
          onClick={handleWishlistClick}
          className="absolute top-2 right-2 z-20 h-8 w-8 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors"
          data-testid={`button-wishlist-${product.id}`}
        >
          <Heart className={cn("h-4 w-4", isInWishlist ? "fill-red-500 text-red-500" : "text-gray-600")} />
        </button>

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

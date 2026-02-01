import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Heart, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { apiRequest } from "@/lib/queryClient";
import type { Product, WishlistItem } from "@shared/schema";

export default function Wishlist() {
  const { user, isLoading: authLoading } = useAuth();
  const { addItem } = useCart();
  const queryClient = useQueryClient();

  const { data: wishlistItems, isLoading } = useQuery<WishlistItem[]>({
    queryKey: ["/api/wishlist"],
    enabled: !!user,
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const removeFromWishlistMutation = useMutation({
    mutationFn: async (productId: number) => {
      await apiRequest("DELETE", `/api/wishlist/${productId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
    },
  });

  if (authLoading) {
    return (
      <Layout>
        <div className="container-luxury py-20 text-center">
          <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </Layout>
    );
  }

  if (!user) {
    return (
      <Layout>
        <div className="container-luxury py-20">
          <div className="max-w-md mx-auto text-center space-y-6">
            <Heart className="h-16 w-16 mx-auto text-muted-foreground" />
            <h1 className="font-serif text-3xl font-medium">Your Wishlist</h1>
            <p className="text-muted-foreground">Please sign in to view your wishlist and save your favorite pieces.</p>
            <Link href="/api/login">
              <Button size="lg" className="rounded-none" data-testid="button-signin-wishlist">
                Sign In to Continue
              </Button>
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  const wishlistProducts = wishlistItems
    ?.map((item) => products?.find((p) => p.id === item.productId))
    .filter(Boolean) as Product[];

  return (
    <Layout>
      <div className="container-luxury py-12">
        <h1 className="font-serif text-4xl font-medium mb-8">My Wishlist</h1>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-4">
                <div className="aspect-[4/5] bg-secondary animate-pulse" />
                <div className="h-6 bg-secondary w-3/4 animate-pulse" />
                <div className="h-4 bg-secondary w-1/2 animate-pulse" />
              </div>
            ))}
          </div>
        ) : wishlistProducts?.length === 0 ? (
          <div className="text-center py-20 space-y-6">
            <Heart className="h-16 w-16 mx-auto text-muted-foreground" />
            <h2 className="font-serif text-2xl">Your wishlist is empty</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Start adding pieces you love by clicking the heart icon on any product.
            </p>
            <Link href="/shop">
              <Button className="rounded-none" data-testid="button-browse-jewelry">
                Browse Jewelry <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {wishlistProducts?.map((product) => (
              <div key={product.id} className="group" data-testid={`wishlist-item-${product.id}`}>
                <Link href={`/product/${product.id}`}>
                  <div className="aspect-[4/5] overflow-hidden bg-secondary mb-4 relative">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </Link>
                <div className="space-y-2">
                  <Link href={`/product/${product.id}`}>
                    <h3 className="font-medium text-lg hover:text-primary transition-colors">{product.name}</h3>
                  </Link>
                  <p className="text-muted-foreground">${product.price}</p>
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 rounded-none"
                      onClick={() => addItem(product)}
                      data-testid={`button-add-to-cart-${product.id}`}
                    >
                      <ShoppingBag className="h-4 w-4 mr-2" />
                      Add to Cart
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive"
                      onClick={() => removeFromWishlistMutation.mutate(product.id)}
                      data-testid={`button-remove-wishlist-${product.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

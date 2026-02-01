import { useRoute } from "wouter";
import { Layout } from "@/components/layout";
import { useProduct } from "@/hooks/use-products";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";
import { Star, Truck, RefreshCcw, ShieldCheck, Minus, Plus } from "lucide-react";
import { useReviews, useCreateReview } from "@/hooks/use-reviews";
import { useAuth } from "@/hooks/use-auth";
import { Textarea } from "@/components/ui/textarea";

export default function ProductDetails() {
  const [, params] = useRoute("/product/:id");
  const productId = Number(params?.id);
  
  const { data: product, isLoading } = useProduct(productId);
  const { addItem, setOpen } = useCart();
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  if (isLoading || !product) {
    return (
      <Layout>
        <div className="container-luxury py-24 flex items-center justify-center">
          <div className="animate-pulse flex flex-col items-center">
            <div className="h-8 w-64 bg-secondary mb-4" />
            <div className="h-96 w-96 bg-secondary rounded-lg" />
          </div>
        </div>
      </Layout>
    );
  }

  const handleAddToCart = () => {
    addItem(product, quantity);
    setOpen(true);
  };

  return (
    <Layout>
      <div className="container-luxury py-12 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24">
          
          {/* Gallery Section */}
          <div className="space-y-4">
            <div className="aspect-[4/5] w-full overflow-hidden bg-secondary border border-border">
              <img 
                src={product.images[activeImage]} 
                alt={product.name} 
                className="w-full h-full object-cover animate-fade-in"
              />
            </div>
            <div className="grid grid-cols-4 gap-4">
              {product.images.map((img, index) => (
                <button
                  key={index}
                  className={`aspect-square overflow-hidden border ${
                    activeImage === index ? 'border-primary' : 'border-transparent'
                  }`}
                  onClick={() => setActiveImage(index)}
                >
                  <img src={img} alt="" className="w-full h-full object-cover hover:opacity-80 transition-opacity" />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="flex flex-col">
            <h1 className="font-serif text-4xl md:text-5xl mb-2">{product.name}</h1>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-2xl font-medium">${Number(product.price).toFixed(2)}</span>
              <span className="text-sm text-muted-foreground px-2 py-1 bg-secondary rounded">
                In Stock
              </span>
            </div>

            <p className="text-muted-foreground leading-relaxed mb-8">
              {product.description}
            </p>

            <div className="space-y-6 mb-8">
              {/* Characteristics */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex justify-between border-b border-border py-2">
                  <span className="text-muted-foreground">Metal</span>
                  <span className="font-medium">{product.metalType}</span>
                </div>
                <div className="flex justify-between border-b border-border py-2">
                  <span className="text-muted-foreground">Gemstone</span>
                  <span className="font-medium">{product.gemstone || "None"}</span>
                </div>
                <div className="flex justify-between border-b border-border py-2">
                  <span className="text-muted-foreground">Category</span>
                  <span className="font-medium">{product.category}</span>
                </div>
              </div>

              {/* Quantity & Add to Cart */}
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-border h-12 w-32">
                  <button 
                    className="w-10 h-full flex items-center justify-center hover:bg-secondary transition-colors"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="flex-1 text-center font-medium">{quantity}</span>
                  <button 
                    className="w-10 h-full flex items-center justify-center hover:bg-secondary transition-colors"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <Button 
                  size="lg" 
                  className="flex-1 h-12 text-base rounded-none"
                  onClick={handleAddToCart}
                >
                  Add to Cart - ${(Number(product.price) * quantity).toFixed(2)}
                </Button>
              </div>
            </div>

            <Separator className="my-8" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center text-xs text-muted-foreground">
              <div className="flex flex-col items-center gap-2">
                <Truck className="h-6 w-6 text-primary" />
                <span>Free shipping on orders over $250</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <RefreshCcw className="h-6 w-6 text-primary" />
                <span>30-day free returns policy</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <ShieldCheck className="h-6 w-6 text-primary" />
                <span>Lifetime warranty included</span>
              </div>
            </div>
          </div>
        </div>

        <ReviewsSection productId={productId} />
      </div>
    </Layout>
  );
}

function ReviewsSection({ productId }: { productId: number }) {
  const { data: reviews } = useReviews(productId);
  const { user } = useAuth();
  const createReview = useCreateReview();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createReview.mutate({
      productId,
      data: { rating, comment }
    }, {
      onSuccess: () => {
        setComment("");
        setRating(5);
      }
    });
  };

  return (
    <div className="mt-24 max-w-4xl mx-auto">
      <h2 className="font-serif text-3xl mb-8 text-center">Customer Reviews</h2>
      
      {/* Reviews List */}
      <div className="space-y-8 mb-12">
        {reviews?.length === 0 ? (
          <p className="text-center text-muted-foreground">No reviews yet. Be the first to review!</p>
        ) : (
          reviews?.map((review) => (
            <div key={review.id} className="border-b border-border pb-8">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex text-primary">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'text-muted'}`} />
                  ))}
                </div>
                <span className="font-medium text-sm">{review.userName}</span>
                <span className="text-xs text-muted-foreground">• {new Date(review.createdAt!).toLocaleDateString()}</span>
              </div>
              <p className="text-muted-foreground">{review.comment}</p>
            </div>
          ))
        )}
      </div>

      {/* Write Review */}
      {user ? (
        <div className="bg-secondary/30 p-8 rounded-lg">
          <h3 className="font-serif text-xl mb-4">Write a Review</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="focus:outline-none"
                  >
                    <Star 
                      className={`w-6 h-6 ${star <= rating ? 'text-primary fill-primary' : 'text-muted-foreground'}`} 
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Comment</label>
              <Textarea 
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your thoughts..."
                required
                className="bg-background"
              />
            </div>
            <Button type="submit" disabled={createReview.isPending}>
              {createReview.isPending ? "Posting..." : "Post Review"}
            </Button>
          </form>
        </div>
      ) : (
        <div className="text-center bg-secondary/30 p-8 rounded-lg">
          <p className="mb-4">Please log in to leave a review.</p>
          <a href="/api/login">
            <Button variant="outline">Login</Button>
          </a>
        </div>
      )}
    </div>
  );
}

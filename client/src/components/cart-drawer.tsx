import { useCart } from "@/hooks/use-cart";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCreateOrder } from "@/hooks/use-orders";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

export function CartDrawer() {
  const { items, isOpen, setOpen, removeItem, updateQuantity, total } = useCart();
  const createOrder = useCreateOrder();

  const handleCheckout = () => {
    createOrder.mutate(
      items.map(item => ({ productId: item.product.id, quantity: item.quantity }))
    );
  };

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent className="w-full sm:max-w-md flex flex-col h-full p-0 gap-0 border-l border-border bg-card">
        <SheetHeader className="px-6 py-4 border-b border-border">
          <SheetTitle className="font-serif text-2xl flex items-center gap-2">
            Shopping Bag <span className="text-sm font-sans font-normal text-muted-foreground">({items.length} items)</span>
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="h-16 w-16 bg-secondary rounded-full flex items-center justify-center mb-4">
              <ShoppingBag className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-serif text-xl font-medium mb-2">Your bag is empty</h3>
            <p className="text-muted-foreground mb-8">Looks like you haven't added anything to your bag yet.</p>
            <Button onClick={() => setOpen(false)} variant="outline" className="w-full max-w-xs">
              Continue Shopping
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 px-6">
              <div className="py-6 space-y-6">
                {items.map((item) => (
                  <div key={item.product.id} className="flex gap-4 group">
                    <div className="h-24 w-24 bg-secondary overflow-hidden flex-shrink-0 border border-border">
                      <img 
                        src={item.product.images[0]} 
                        alt={item.product.name} 
                        className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      />
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-1">
                      <div>
                        <div className="flex justify-between items-start mb-1">
                          <h4 className="font-medium font-serif hover:text-primary cursor-pointer transition-colors line-clamp-1">
                            {item.product.name}
                          </h4>
                          <p className="font-medium">${Number(item.product.price).toFixed(2)}</p>
                        </div>
                        <p className="text-sm text-muted-foreground">{item.product.metalType}</p>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <div className="flex items-center border border-border">
                          <button 
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            className="p-1 hover:bg-secondary transition-colors"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-8 text-center text-xs font-medium">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            className="p-1 hover:bg-secondary transition-colors"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <button 
                          onClick={() => removeItem(item.product.id)}
                          className="text-xs text-muted-foreground hover:text-destructive transition-colors underline underline-offset-2"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            <div className="border-t border-border p-6 bg-secondary/30">
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>Calculated at checkout</span>
                </div>
              </div>
              <Separator className="mb-4" />
              <div className="flex justify-between items-center mb-6">
                <span className="font-serif text-lg font-bold">Total</span>
                <span className="font-serif text-xl font-bold">${total.toFixed(2)}</span>
              </div>
              <Button 
                className="w-full h-12 text-base" 
                onClick={handleCheckout}
                disabled={createOrder.isPending}
              >
                {createOrder.isPending ? "Processing..." : "Checkout"}
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

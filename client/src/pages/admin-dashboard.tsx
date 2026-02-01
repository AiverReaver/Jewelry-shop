import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useProducts, useCreateProduct, useDeleteProduct } from "@/hooks/use-products";
import { useOrders } from "@/hooks/use-orders";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProductSchema } from "@shared/schema";
import { z } from "zod";
import { useState } from "react";
import { Trash2, Plus } from "lucide-react";

export default function AdminDashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) return null;
  
  // Basic admin check (in real app, use role claim)
  if (!isAuthenticated || user?.email !== 'admin@lumiere.com') {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <h1 className="text-2xl font-serif mb-4">Access Denied</h1>
            <p>You do not have permission to view this page.</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container-luxury py-12">
        <h1 className="font-serif text-3xl mb-8">Admin Dashboard</h1>
        
        <Tabs defaultValue="products">
          <TabsList className="mb-8">
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
          </TabsList>
          
          <TabsContent value="products">
            <ProductsTable />
          </TabsContent>
          
          <TabsContent value="orders">
            <OrdersTable />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}

function ProductsTable() {
  const { data: products, isLoading } = useProducts();
  const deleteProduct = useDeleteProduct();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> Add Product</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Product</DialogTitle>
            </DialogHeader>
            <ProductForm onSuccess={() => setIsDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Image</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products?.map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                  <img src={product.images[0]} alt="" className="w-10 h-10 object-cover rounded bg-secondary" />
                </TableCell>
                <TableCell className="font-medium">{product.name}</TableCell>
                <TableCell>{product.category}</TableCell>
                <TableCell>${Number(product.price).toFixed(2)}</TableCell>
                <TableCell>{product.stock}</TableCell>
                <TableCell className="text-right">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => {
                      if (confirm("Are you sure?")) deleteProduct.mutate(product.id);
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function OrdersTable() {
  const { data: orders, isLoading } = useOrders();

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Order ID</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders?.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="font-mono">#{order.id}</TableCell>
              <TableCell>
                <span className={`px-2 py-1 rounded text-xs font-medium uppercase ${
                  order.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {order.status}
                </span>
              </TableCell>
              <TableCell>${Number(order.total).toFixed(2)}</TableCell>
              <TableCell>{new Date(order.createdAt!).toLocaleDateString()}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

// Form schema with array transformation for images
const formSchema = insertProductSchema.extend({
  price: z.coerce.number(),
  stock: z.coerce.number(),
  images: z.string().transform(str => str.split(',').map(s => s.trim()).filter(Boolean)),
});

type FormValues = z.infer<typeof formSchema> & { images: string }; // Override images type for input

function ProductForm({ onSuccess }: { onSuccess: () => void }) {
  const createProduct = useCreateProduct();
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema.omit({ images: true }).extend({ images: z.string() })) as any,
  });

  const onSubmit = (data: FormValues) => {
    // Transform string input back to array for API
    const apiData = {
      ...data,
      images: data.images.split(',').map(s => s.trim()),
    };
    
    createProduct.mutate(apiData as any, {
      onSuccess,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Name</label>
          <Input {...register("name")} placeholder="Gold Necklace" />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Category</label>
          <Input {...register("category")} placeholder="Necklace, Ring..." />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Description</label>
        <Textarea {...register("description")} placeholder="Product description..." />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Price</label>
          <Input type="number" step="0.01" {...register("price")} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Stock</label>
          <Input type="number" {...register("stock")} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Metal Type</label>
          <Input {...register("metalType")} placeholder="Gold, Silver..." />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Gemstone (Optional)</label>
          <Input {...register("gemstone")} placeholder="Diamond, Ruby..." />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Images (Comma separated URLs)</label>
        <Textarea {...register("images")} placeholder="https://..., https://..." />
        <p className="text-xs text-muted-foreground">Paste image URLs separated by commas.</p>
      </div>

      <Button type="submit" className="w-full" disabled={createProduct.isPending}>
        {createProduct.isPending ? "Creating..." : "Create Product"}
      </Button>
    </form>
  );
}

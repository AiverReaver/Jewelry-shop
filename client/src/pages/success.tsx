import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { CheckCircle, Package, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function Success() {
  return (
    <Layout>
      <div className="container-luxury py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-lg mx-auto text-center space-y-8"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          >
            <CheckCircle className="h-20 w-20 mx-auto text-green-500" />
          </motion.div>

          <div className="space-y-4">
            <h1 className="font-serif text-4xl font-medium">Thank You!</h1>
            <p className="text-xl text-muted-foreground">Your order has been placed successfully.</p>
          </div>

          <div className="bg-secondary/50 p-6 space-y-4">
            <div className="flex items-center justify-center gap-3">
              <Package className="h-5 w-5 text-primary" />
              <span className="font-medium">Order Confirmation Sent</span>
            </div>
            <p className="text-sm text-muted-foreground">
              We've sent a confirmation email with your order details. You can track your order status from your account.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link href="/shop">
              <Button variant="outline" className="rounded-none min-w-[180px]" data-testid="button-continue-shopping">
                Continue Shopping
              </Button>
            </Link>
            <Link href="/">
              <Button className="rounded-none min-w-[180px]" data-testid="button-back-home">
                Back to Home <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}

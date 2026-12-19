import type { Metadata } from "next";
import { CartView } from "@/components/store/cart-view";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review the digital products in your PixelMart cart before checkout.",
};

export default function CartPage() {
  return <CartView />;
}

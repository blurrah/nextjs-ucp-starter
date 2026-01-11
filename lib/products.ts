import { Item } from "./ucp/types";

export interface Product extends Item {
  category: string;
  stock: number;
}

export const products: Product[] = [
  {
    id: "prod_1",
    title: "Classic Cotton T-Shirt",
    subtitle: "Comfortable everyday wear",
    description:
      "A premium cotton t-shirt with a relaxed fit. Perfect for casual outings.",
    image_url: "https://picsum.photos/seed/tshirt/400/400",
    price: 2999, // $29.99
    category: "clothing",
    stock: 100,
  },
  {
    id: "prod_2",
    title: "Wireless Bluetooth Headphones",
    subtitle: "Premium sound quality",
    description:
      "Over-ear headphones with active noise cancellation and 30-hour battery life.",
    image_url: "https://picsum.photos/seed/headphones/400/400",
    price: 14999, // $149.99
    category: "electronics",
    stock: 50,
  },
  {
    id: "prod_3",
    title: "Leather Wallet",
    subtitle: "Genuine leather",
    description:
      "Slim bifold wallet with RFID blocking technology. Holds 8 cards.",
    image_url: "https://picsum.photos/seed/wallet/400/400",
    price: 4999, // $49.99
    category: "accessories",
    stock: 75,
  },
  {
    id: "prod_4",
    title: "Running Shoes",
    subtitle: "Lightweight performance",
    description:
      "Breathable mesh upper with responsive cushioning for long-distance comfort.",
    image_url: "https://picsum.photos/seed/shoes/400/400",
    price: 11999, // $119.99
    category: "clothing",
    stock: 60,
  },
  {
    id: "prod_5",
    title: "Smart Watch",
    subtitle: "Fitness tracking & more",
    description:
      "Track your health metrics, receive notifications, and control your smart home.",
    image_url: "https://picsum.photos/seed/watch/400/400",
    price: 29999, // $299.99
    category: "electronics",
    stock: 30,
  },
  {
    id: "prod_6",
    title: "Sunglasses",
    subtitle: "UV400 protection",
    description:
      "Stylish polarized sunglasses with durable metal frame.",
    image_url: "https://picsum.photos/seed/sunglasses/400/400",
    price: 7999, // $79.99
    category: "accessories",
    stock: 80,
  },
];

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function getProductsByCategory(category: string): Product[] {
  return products.filter((p) => p.category === category);
}

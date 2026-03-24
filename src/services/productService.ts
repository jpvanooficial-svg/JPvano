import { collection, addDoc, getDocs, query, orderBy, limit, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { handleFirestoreError, OperationType } from "../utils/firestoreErrorHandler";

export interface Product {
  id?: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  images: string[];
  category: string;
  stock: number;
  source: "manual" | "magalu";
  externalId?: string;
  rating?: number;
  reviewCount?: number;
  createdAt?: any;
}

export interface Order {
  id?: string;
  userId: string;
  items: any[];
  total: number;
  status: "pending" | "paid" | "shipped" | "delivered" | "cancelled";
  paymentId?: string;
  trackingCode?: string;
  source: "manual" | "magalu";
  magaluOrderId?: string;
  createdAt?: any;
}

export const ProductService = {
  async getProducts(limitCount = 12) {
    const path = "products";
    try {
      const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(limitCount));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async addProduct(product: Omit<Product, "id" | "createdAt">) {
    const path = "products";
    try {
      return await addDoc(collection(db, path), {
        ...product,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  // Magalu API integration
  async importFromMagalu(magaluId: string) {
    // In a real app, this would call the backend which calls Magalu API
    // For now, we simulate the data
    const mockMagaluProduct: Omit<Product, "id" | "createdAt"> = {
      title: `Produto Magalu ${magaluId}`,
      description: "Descrição importada do Magazine Luiza",
      price: Math.random() * 1000,
      images: ["https://picsum.photos/seed/magalu/400/400"],
      category: "Importado",
      stock: 30,
      source: "magalu",
      externalId: magaluId,
    };
    return await this.addProduct(mockMagaluProduct);
  },

  async getOrders() {
    const path = "orders";
    try {
      const q = query(collection(db, path), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }
};

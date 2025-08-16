export interface ApiEndpoint {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  description: string;
  summary: string;
  inputs: string;
  category: string;
  params?: string[];
  body?: boolean;
}

export interface RequestHistory {
  id: string;
  method: string;
  url: string;
  timestamp: Date;
  status?: number;
}
export interface Product {
  id: string;
  name: string;
  description: string;
  shortDescription: string;
  price: number;
  categoryId: string;
  images: string[];
  sponsor: string;
  filters: string[];
  keywords: string[];
  rating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
  popularityScore: number;
}
export type Page = "api-tester" | "search-product";

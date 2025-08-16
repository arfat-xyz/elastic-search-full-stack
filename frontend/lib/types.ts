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

export type Page = "api-tester" | "search-product";

import { create } from "zustand";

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

interface ApiTesterState {
  currentPage: Page;
  baseUrl: string;
  selectedEndpoint: ApiEndpoint | null;
  requestBody: string;
  queryParams: string;
  pathParams: Record<string, string>;
  response: string;
  loading: boolean;
  searchTerm: string;
  selectedCategory: string;
  history: RequestHistory[];
  favorites: string[];
  setCurrentPage: (page: Page) => void;
  setBaseUrl: (url: string) => void;
  setSelectedEndpoint: (endpoint: ApiEndpoint | null) => void;
  setRequestBody: (body: string) => void;
  setQueryParams: (params: string) => void;
  setPathParams: (
    params:
      | Record<string, string>
      | ((prev: Record<string, string>) => Record<string, string>)
  ) => void;
  setResponse: (response: string) => void;
  setLoading: (loading: boolean) => void;
  setSearchTerm: (term: string) => void;
  setSelectedCategory: (category: string) => void;
  setHistory: (
    history: RequestHistory[] | ((prev: RequestHistory[]) => RequestHistory[])
  ) => void;
  toggleFavorite: (endpointPath: string) => void;
  setFavorites: (favorites: string[] | ((prev: string[]) => string[])) => void;
}

export const useApiTesterStore = create<ApiTesterState>((set) => ({
  currentPage: "api-tester",
  baseUrl: "http://localhost:4000",
  selectedEndpoint: null,
  requestBody: "",
  queryParams: "",
  pathParams: {},
  response: "",
  loading: false,
  searchTerm: "",
  selectedCategory: "all",
  history: [],
  favorites: [],
  setCurrentPage: (page) => set({ currentPage: page }),
  setBaseUrl: (url) => set({ baseUrl: url }),
  setSelectedEndpoint: (endpoint) => set({ selectedEndpoint: endpoint }),
  setRequestBody: (body) => set({ requestBody: body }),
  setQueryParams: (params) => set({ queryParams: params }),
  setPathParams: (params) =>
    set((state) => ({
      pathParams:
        typeof params === "function" ? params(state.pathParams) : params,
    })),
  setResponse: (response) => set({ response: response }),
  setLoading: (loading) => set({ loading: loading }),
  setSearchTerm: (term) => set({ searchTerm: term }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setHistory: (history) =>
    set((state) => ({
      history: typeof history === "function" ? history(state.history) : history,
    })),
  toggleFavorite: (endpointPath) =>
    set((state) => ({
      favorites: state.favorites.includes(endpointPath)
        ? state.favorites.filter((path) => path !== endpointPath)
        : [...state.favorites, endpointPath],
    })),
  setFavorites: (favorites) =>
    set((state) => ({
      favorites:
        typeof favorites === "function"
          ? favorites(state.favorites)
          : favorites,
    })),
}));

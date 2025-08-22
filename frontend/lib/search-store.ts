import { create } from "zustand";
import { Product } from "@/lib/types";
import { itemPerPage } from "@/lib/constant";
import { useApiTesterStore } from "./zustand";
import { useEffect } from "react";

interface SearchState {
  searchQuery: string;
  products: Product[];
  totalPages: number;
  currentPage: number;
  itemsPerPage: number;
  loading: boolean;
  queryTime: number | null;
  totalProducts: number;
  docsPerYear: { [key: string]: number };
  apiRoute: ApiRoute;
  selectedYears: string[];
  setSearchQuery: (query: string) => void;
  setProducts: (products: Product[]) => void;
  setTotalPages: (pages: number) => void;
  setCurrentPage: (page: number) => void;
  setItemsPerPage: (items: number) => void;
  setLoading: (loading: boolean) => void;
  setQueryTime: (time: number | null) => void;
  setTotalProducts: (total: number) => void;
  setDocsPerYear: (docs: { [key: string]: number }) => void;
  setApiRoute: (route: ApiRoute) => void;
  setSelectedYears: (years: string[]) => void;
  handleSearch: (page?: number, query?: string) => Promise<void>;
}

// Define a union type for valid API routes
type ApiRoute =
  | "search-using-from"
  | "search-with-yearly-aggregation"
  | "search-with-enhanced-ux"
  | "search-with-dense-vector";

// Define the API configuration with the union type
const API_CONFIG: Record<
  ApiRoute,
  { indexName: string; supportsYearFilter: boolean }
> = {
  "search-using-from": {
    indexName: "arfat-e-commerce",
    supportsYearFilter: false,
  },
  "search-with-yearly-aggregation": {
    indexName: "arfat-e-commerce",
    supportsYearFilter: true,
  },
  "search-with-enhanced-ux": {
    indexName: "arfat-e-commerce",
    supportsYearFilter: true,
  },
  "search-with-dense-vector": {
    indexName: "arfat-e-commerce-dense-vector",
    supportsYearFilter: true,
  },
};

export const useSearchStore = create<SearchState>((set, get) => ({
  searchQuery: "",
  products: [],
  totalPages: 0,
  currentPage: 1,
  itemsPerPage: 10,
  loading: false,
  queryTime: null,
  totalProducts: 0,
  docsPerYear: {},
  apiRoute: "search-using-from",
  selectedYears: [],

  setSearchQuery: (query) => set({ searchQuery: query }),
  setProducts: (products) => set({ products }),
  setTotalPages: (pages) => set({ totalPages: pages }),
  setCurrentPage: (page) => set({ currentPage: page }),
  setItemsPerPage: (items) => set({ itemsPerPage: items }),
  setLoading: (loading) => set({ loading }),
  setQueryTime: (time) => set({ queryTime: time }),
  setTotalProducts: (total) => set({ totalProducts: total }),
  setDocsPerYear: (docs) => set({ docsPerYear: docs }),
  setApiRoute: (route) => set({ apiRoute: route }),
  setSelectedYears: (years) => set({ selectedYears: years }),

  handleSearch: async (page = 1, query = get().searchQuery) => {
    set({ loading: true });
    const startTime = Date.now();
    const { baseUrl } = useApiTesterStore.getState();
    const { apiRoute, selectedYears, itemsPerPage } = get();
    const config = API_CONFIG[apiRoute] || API_CONFIG["search-using-from"];

    try {
      const yearQuery =
        config.supportsYearFilter && selectedYears.length > 0
          ? `&year=${encodeURIComponent(selectedYears.join(","))}`
          : "";
      const response = await fetch(
        `${baseUrl}/search/${apiRoute}?query=${encodeURIComponent(
          query
        )}&page=${page}&size=${itemsPerPage}&indexName=${
          config.indexName
        }${yearQuery}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json().then((res) => res.data);

      const endTime = Date.now();
      set({
        totalProducts: data?.total ?? 0,
        products: data?.products ?? [],
        totalPages: data?.totalPages ?? 0,
        currentPage: page,
        queryTime: endTime - startTime,
        docsPerYear: data?.docsPerYear ?? {},
      });
    } catch (error) {
      console.error(`Search error for ${apiRoute}:`, error);
      set({
        products: [],
        totalPages: 0,
        queryTime: null,
        docsPerYear: {},
      });
    } finally {
      set({ loading: false });
    }
  },
}));

// Initialize search on mount
export const initializeSearch = () => {
  useSearchStore.getState().handleSearch(1, "");
};

// Trigger search when itemsPerPage, apiRoute, or selectedYears change
export const useSearchEffect = () => {
  useEffect(() => {
    const { handleSearch, searchQuery } = useSearchStore.getState();
    handleSearch(1, searchQuery);
  }, [
    useSearchStore.getState().itemsPerPage,
    useSearchStore.getState().apiRoute,
    useSearchStore.getState().selectedYears,
  ]);
};

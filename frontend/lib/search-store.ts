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
  apiRoute: string;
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
  setApiRoute: (route: string) => void;
  setSelectedYears: (years: string[]) => void;
  handleSearch: (page?: number, query?: string) => Promise<void>;
}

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

    try {
      const yearQuery =
        get().apiRoute === "search-with-yearly-aggregation" &&
        get().selectedYears.length > 0
          ? `&year=${encodeURIComponent(get().selectedYears.join(","))}`
          : "";
      const data = await fetch(
        `${baseUrl}/search/${get().apiRoute}?query=${encodeURIComponent(
          query
        )}&page=${page}&size=${
          get().itemsPerPage
        }&indexName=arfat-e-commerce${yearQuery}`
      )
        .then((res) => res.json())
        .then((data) => data.data);

      const endTime = Date.now();
      set({
        totalProducts: data?.total || 0,
        products: data.products || [],
        totalPages: data.totalPages || 0,
        currentPage: page,
        queryTime: endTime - startTime,
        docsPerYear: data.docsPerYear || {},
      });
    } catch (error) {
      console.error("Search error:", error);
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
    useSearchStore
      .getState()
      .handleSearch(1, useSearchStore.getState().searchQuery);
  }, [
    useSearchStore.getState().itemsPerPage,
    useSearchStore.getState().apiRoute,
    useSearchStore.getState().selectedYears,
  ]);
};

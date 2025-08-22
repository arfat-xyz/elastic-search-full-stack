import { create } from "zustand";
import { Product } from "@/lib/types";
import { itemPerPage } from "@/lib/constant";
import { useApiTesterStore } from "./zustand";
import { useEffect } from "react";

interface Category {
  categoryId: string;
  count: number;
}

interface PriceRange {
  rangeStart: number;
  count: number;
}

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
  categories: Category[];
  priceRanges: PriceRange[];
  apiRoute: ApiRoute;
  selectedYears: string[];
  selectedCategories: string[];
  selectedPriceRanges: number[];
  setSearchQuery: (query: string) => void;
  setProducts: (products: Product[]) => void;
  setTotalPages: (pages: number) => void;
  setCurrentPage: (page: number) => void;
  setItemsPerPage: (items: number) => void;
  setLoading: (loading: boolean) => void;
  setQueryTime: (time: number | null) => void;
  setTotalProducts: (total: number) => void;
  setDocsPerYear: (docs: { [key: string]: number }) => void;
  setCategories: (categories: Category[]) => void;
  setPriceRanges: (priceRanges: PriceRange[]) => void;
  setApiRoute: (route: ApiRoute) => void;
  setSelectedYears: (years: string[]) => void;
  setSelectedCategories: (categories: string[]) => void;
  setSelectedPriceRanges: (priceRanges: number[]) => void;
  handleSearch: (page?: number, query?: string) => Promise<void>;
}

type ApiRoute =
  | "search-using-from"
  | "search-with-yearly-aggregation"
  | "search-with-enhanced-ux"
  | "search-with-dense-vector";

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
  categories: [],
  priceRanges: [],
  apiRoute: "search-using-from",
  selectedYears: [],
  selectedCategories: [],
  selectedPriceRanges: [],

  setSearchQuery: (query) => set({ searchQuery: query }),
  setProducts: (products) => set({ products }),
  setTotalPages: (pages) => set({ totalPages: pages }),
  setCurrentPage: (page) => set({ currentPage: page }),
  setItemsPerPage: (items) => set({ itemsPerPage: items }),
  setLoading: (loading) => set({ loading }),
  setQueryTime: (time) => set({ queryTime: time }),
  setTotalProducts: (total) => set({ totalProducts: total }),
  setDocsPerYear: (docs) => set({ docsPerYear: docs }),
  setCategories: (categories) => set({ categories }),
  setPriceRanges: (priceRanges) => set({ priceRanges }),
  setApiRoute: (route) => set({ apiRoute: route }),
  setSelectedYears: (years) => set({ selectedYears: years }),
  setSelectedCategories: (categories) =>
    set({ selectedCategories: categories }),
  setSelectedPriceRanges: (priceRanges) =>
    set({ selectedPriceRanges: priceRanges }),

  handleSearch: async (page = 1, query = get().searchQuery) => {
    set({ loading: true });
    const startTime = Date.now();
    const { baseUrl } = useApiTesterStore.getState();
    const {
      apiRoute,
      selectedYears,
      selectedCategories,
      selectedPriceRanges,
      itemsPerPage,
    } = get();
    const config = API_CONFIG[apiRoute] || API_CONFIG["search-using-from"];

    try {
      const yearQuery =
        config.supportsYearFilter && selectedYears.length > 0
          ? `&year=${encodeURIComponent(selectedYears.join(","))}`
          : "";
      const categoryQuery =
        selectedCategories.length > 0
          ? `&categories=${encodeURIComponent(selectedCategories.join(","))}`
          : "";
      const priceRangeQuery =
        selectedPriceRanges.length > 0
          ? `&priceRanges=${encodeURIComponent(selectedPriceRanges.join(","))}`
          : "";
      const response = await fetch(
        `${baseUrl}/search/${apiRoute}?query=${encodeURIComponent(
          query
        )}&page=${page}&size=${itemsPerPage}&indexName=${
          config.indexName
        }${yearQuery}${categoryQuery}${priceRangeQuery}`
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
        docsPerYear: data?.docsPerYear
          ? data?.docsPerYear
          : data?.aggregations?.docsPerYear
          ? data?.aggregations?.docsPerYear
          : {},
        categories: data?.aggregations?.categories ?? [],
        priceRanges: data?.aggregations?.priceRanges ?? [],
      });
    } catch (error) {
      console.error(`Search error for ${apiRoute}:`, error);
      set({
        products: [],
        totalPages: 0,
        queryTime: null,
        docsPerYear: {},
        categories: [],
        priceRanges: [],
      });
    } finally {
      set({ loading: false });
    }
  },
}));

export const initializeSearch = () => {
  useSearchStore.getState().handleSearch(1, "");
};

export const useSearchEffect = () => {
  useEffect(() => {
    const { handleSearch, searchQuery } = useSearchStore.getState();
    handleSearch(1, searchQuery);
  }, [
    useSearchStore.getState().itemsPerPage,
    useSearchStore.getState().apiRoute,
    useSearchStore.getState().selectedYears,
    useSearchStore.getState().selectedCategories,
    useSearchStore.getState().selectedPriceRanges,
  ]);
};

import { SearchProductPage } from "@/components/SearchComponent";
import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Product Search | E-commerce Demo",
  description:
    "Search products with pagination, filters, yearly aggregations, and query performance metrics. A demo e-commerce search experience.",
  keywords: [
    "product search",
    "ecommerce demo",
    "search with filters",
    "pagination",
    "yearly aggregation",
    "product finder",
  ],
  openGraph: {
    title: "Product Search - E-commerce Demo",
    description:
      "Explore products with powerful search, filters, and yearly aggregation insights in an e-commerce demo environment.",
    type: "website",
    url: "https://yourdomain.com/search-products",
  },
};

const SearchPage = () => {
  return <SearchProductPage />;
};

export default SearchPage;

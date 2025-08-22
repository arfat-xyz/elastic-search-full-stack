"use client";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Search, ShoppingCart } from "lucide-react";
import { Product } from "@/lib/types";
import SingleProductCard from "../SingleProductCard";
import { useSearchStore } from "@/lib/search-store";
import Pagination from "../Pagination";

export function Result() {
  const {
    products,
    loading,
    totalPages,
    currentPage,
    searchQuery,
    handleSearch,
  } = useSearchStore();

  const SkeletonCard = () => (
    <Card className="overflow-hidden animate-pulse">
      <div className="relative w-full h-48 bg-muted" />
      <CardContent className="p-4 space-y-3">
        <div className="h-4 bg-muted rounded w-3/4" />
        <div className="h-3 bg-muted rounded w-1/2" />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <div className="h-3 w-3 bg-muted rounded-full" />
            <div className="h-3 bg-muted rounded w-12" />
          </div>
          <div className="h-6 bg-muted rounded w-16" />
        </div>
      </CardContent>
    </Card>
  );

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Search Results</CardTitle>
          {loading && <CardDescription>Searching products...</CardDescription>}
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({
                length: useSearchStore.getState().itemsPerPage,
              }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((product: Product) => (
                <SingleProductCard product={product} key={product?.id} />
              ))}
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-12">
              {searchQuery ? (
                <div>
                  <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No products found for "{searchQuery}"</p>
                </div>
              ) : (
                <div>
                  <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No products available</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          handlePageChange={(page) => handleSearch(page)}
          loading={loading}
          totalPages={totalPages}
        />
      )}
    </>
  );
}

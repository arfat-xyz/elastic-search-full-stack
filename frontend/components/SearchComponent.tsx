"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, ShoppingCart, Star } from "lucide-react";
import { useApiTesterStore } from "@/lib/zustand";
import { itemPerPage } from "@/lib/constant";

export function SearchProductPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [products, setProducts] = useState<any[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);
  const [queryTime, setQueryTime] = useState<number | null>(null);
  const { baseUrl } = useApiTesterStore();

  const handleSearch = async (page = 1) => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    const startTime = Date.now();

    try {
      const response = await fetch(`${baseUrl}/search-products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: searchQuery,
          page: page,
          size: itemsPerPage,
        }),
      });

      const data = await response.json();
      const endTime = Date.now();

      setProducts(data.products || []);
      setTotalPages(data.totalPages || 0);
      setCurrentPage(page);
      setQueryTime(endTime - startTime);
    } catch (error) {
      console.error("Search error:", error);
      setProducts([]);
      setTotalPages(0);
      setQueryTime(null);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      handleSearch(page);
    }
  };

  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(Number.parseInt(value));
    if (searchQuery.trim()) {
      handleSearch(1);
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="grid grid-cols-12 gap-6">
        {/* Sidebar */}
        <div className="col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Search Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label
                  htmlFor="search-input"
                  className="text-sm font-medium mb-2 block"
                >
                  Search Products
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="search-input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Enter product name or keyword..."
                    onKeyPress={(e) => e.key === "Enter" && handleSearch(1)}
                  />
                  <Button
                    onClick={() => handleSearch(1)}
                    disabled={loading}
                    className="cursor-pointer"
                  >
                    <Search className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div>
                <Label
                  htmlFor="items-per-page"
                  className="text-sm font-medium mb-2 block"
                >
                  Items per page
                </Label>
                <Select
                  value={itemsPerPage.toString()}
                  onValueChange={handleItemsPerPageChange}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {itemPerPage.map((item, i) => (
                      <SelectItem value={`${item}`}>{item} items</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {queryTime !== null && (
                <div className="bg-muted p-3 rounded-lg">
                  <p className="text-sm font-medium">Query Time</p>
                  <p className="text-lg font-mono text-primary">
                    {queryTime}ms
                  </p>
                </div>
              )}

              {totalPages > 0 && (
                <div className="bg-muted p-3 rounded-lg">
                  <p className="text-sm font-medium">Results</p>
                  <p className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {products.length} products shown
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="col-span-9 space-y-6">
          {/* Products Grid */}
          <Card>
            <CardHeader>
              <CardTitle>Search Results</CardTitle>
              {loading && (
                <CardDescription>Searching products...</CardDescription>
              )}
            </CardHeader>
            <CardContent>
              {products.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products.map((product) => (
                    <Card key={product.id} className="overflow-hidden">
                      <div className="aspect-video bg-muted relative">
                        {product.images && product.images[0] ? (
                          <img
                            src={product.images[0] || "/placeholder.svg"}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                            No Image
                          </div>
                        )}
                        <div className="absolute top-2 right-2">
                          <Badge variant="secondary">${product.price}</Badge>
                        </div>
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-semibold text-sm mb-2 line-clamp-2">
                          {product.name}
                        </h3>
                        <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                          {product.shortDescription}
                        </p>
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span>{product.rating}/100</span>
                            <span className="text-muted-foreground">
                              ({product.reviewCount})
                            </span>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {product.categoryId}
                          </Badge>
                        </div>
                        {product.filters && product.filters.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {product.filters
                              .slice(0, 2)
                              .map((filter: string, index: number) => (
                                <Badge
                                  key={index}
                                  variant="secondary"
                                  className="text-xs"
                                >
                                  {filter}
                                </Badge>
                              ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-12">
                  {loading ? (
                    <div>
                      <Search className="h-12 w-12 mx-auto mb-4 opacity-50 animate-pulse" />
                      <p>Searching products...</p>
                    </div>
                  ) : searchQuery ? (
                    <div>
                      <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No products found for "{searchQuery}"</p>
                    </div>
                  ) : (
                    <div>
                      <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Enter a search term to find products</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pagination */}
          {totalPages > 1 && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <Button
                    variant="outline"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage <= 1 || loading}
                    className="cursor-pointer"
                  >
                    Previous
                  </Button>

                  <div className="flex items-center gap-2">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }

                      return (
                        <Button
                          key={pageNum}
                          variant={
                            currentPage === pageNum ? "default" : "outline"
                          }
                          size="sm"
                          onClick={() => handlePageChange(pageNum)}
                          disabled={loading}
                          className="cursor-pointer"
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                  </div>

                  <Button
                    variant="outline"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages || loading}
                    className="cursor-pointer"
                  >
                    Next
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";
import { useState, useEffect } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Search, ShoppingCart } from "lucide-react";
import { useApiTesterStore } from "@/lib/zustand";
import { itemPerPage } from "@/lib/constant";
import SingleProductCard from "./SingleProductCard";
import { Product } from "@/lib/types";
import Pagination from "./Pagination";

export function SearchProductPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);
  const [queryTime, setQueryTime] = useState<number | null>(null);
  const [totalProducts, setTotalProducts] = useState(0);
  const [docsPerYear, setDocsPerYear] = useState<{ [key: string]: number }>({});
  const [apiRoute, setApiRoute] = useState("search-using-from");
  const [selectedYears, setSelectedYears] = useState<string[]>([]);
  const { baseUrl } = useApiTesterStore();

  const handleSearch = async (page = 1, query = searchQuery) => {
    setLoading(true);
    const startTime = Date.now();

    try {
      // Construct the year query parameter if years are selected and using aggregation endpoint
      const yearQuery =
        apiRoute === "search-with-yearly-aggregation" &&
        selectedYears.length > 0
          ? `&year=${encodeURIComponent(selectedYears.join(","))}`
          : "";
      const data = await fetch(
        `${baseUrl}/search/${apiRoute}?query=${encodeURIComponent(
          query
        )}&page=${page}&size=${itemsPerPage}&indexName=arfat-e-commerce${yearQuery}`
      )
        .then((res) => res.json())
        .then((data) => data.data);

      const endTime = Date.now();
      setTotalProducts(data?.total || 0);
      setProducts(data.products || []);
      setTotalPages(data.totalPages || 0);
      setCurrentPage(page);
      setQueryTime(endTime - startTime);
      setDocsPerYear(data.docsPerYear || {});
    } catch (error) {
      console.error("Search error:", error);
      setProducts([]);
      setTotalPages(0);
      setQueryTime(null);
      setDocsPerYear({});
    } finally {
      setLoading(false);
    }
  };

  // Trigger search with empty query on component mount
  useEffect(() => {
    handleSearch(1, "");
  }, []);

  // Trigger search when itemsPerPage, apiRoute, or selectedYears change
  useEffect(() => {
    handleSearch(1, searchQuery);
  }, [itemsPerPage, apiRoute, selectedYears]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      handleSearch(page);
    }
  };

  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(Number.parseInt(value));
  };

  const handleApiRouteChange = (value: string) => {
    setApiRoute(value);
    // Reset selected years when switching away from aggregation endpoint
    if (value !== "search-with-yearly-aggregation") {
      setSelectedYears([]);
    }
  };

  const handleYearChange = (year: string, checked: boolean) => {
    setSelectedYears((prev) =>
      checked ? [...prev, year] : prev.filter((y) => y !== year)
    );
  };

  // Skeleton loader component for product cards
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
                    onKeyDown={(e) => e.key === "Enter" && handleSearch(1)}
                    className="w-full"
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
                  htmlFor="api-route"
                  className="text-sm font-medium mb-2 block"
                >
                  API Route
                </Label>
                <Select value={apiRoute} onValueChange={handleApiRouteChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-w-[calc(100vw-2rem)]">
                    <SelectItem value="search-using-from">
                      Basic Search
                    </SelectItem>
                    <SelectItem value="search-with-yearly-aggregation">
                      Search with Yearly Aggregation
                    </SelectItem>
                  </SelectContent>
                </Select>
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
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-w-[calc(100vw-2rem)]">
                    {itemPerPage.map((item, i) => (
                      <SelectItem key={i} value={`${item}`}>
                        {item} items
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {apiRoute === "search-with-yearly-aggregation" &&
                Object.keys(docsPerYear).length > 0 && (
                  <div className="bg-muted p-3 rounded-lg">
                    <p className="text-sm font-medium mb-2">Filter by Year</p>
                    <div className="space-y-2">
                      {Object.keys(docsPerYear)
                        .sort((a, b) => parseInt(a) - parseInt(b))
                        .map((year) => (
                          <div
                            key={year}
                            className="flex items-center space-x-2"
                          >
                            <Checkbox
                              id={`year-${year}`}
                              checked={selectedYears.includes(year)}
                              onCheckedChange={(checked) =>
                                handleYearChange(year, !!checked)
                              }
                            />
                            <Label
                              htmlFor={`year-${year}`}
                              className="text-sm text-muted-foreground"
                            >
                              {year} ({docsPerYear[year]} products)
                            </Label>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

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

              {totalProducts > 0 && (
                <div className="bg-muted p-3 rounded-lg">
                  <p className="text-sm font-medium">Total Products</p>
                  <p className="text-sm text-muted-foreground">
                    {totalProducts} products found
                  </p>
                </div>
              )}

              {apiRoute === "search-with-yearly-aggregation" && (
                <div className="bg-muted p-3 rounded-lg">
                  <p className="text-sm font-medium">Documents per Year</p>
                  {Object.keys(docsPerYear).length > 0 ? (
                    <ul className="text-sm text-muted-foreground space-y-1 mt-2">
                      {Object.entries(docsPerYear)
                        .sort(
                          ([yearA], [yearB]) =>
                            parseInt(yearA) - parseInt(yearB)
                        )
                        .map(([year, count]) => (
                          <li key={year} className="flex justify-between">
                            <span>{year}</span>
                            <span>{count} products</span>
                          </li>
                        ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground mt-2">
                      No yearly data available
                    </p>
                  )}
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
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Array.from({ length: itemsPerPage }).map((_, i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              ) : products.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products.map((product) => (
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

          {/* Pagination */}
          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              handlePageChange={handlePageChange}
              loading={loading}
              totalPages={totalPages}
            />
          )}
        </div>
      </div>
    </div>
  );
}

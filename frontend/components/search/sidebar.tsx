"use client";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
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
import { Search } from "lucide-react";
import { itemPerPage } from "@/lib/constant";
import { useSearchStore } from "@/lib/search-store";
import { useCallback } from "react";

// Import or define the ApiRoute type to ensure type safety
type ApiRoute =
  | "search-using-from"
  | "search-with-yearly-aggregation"
  | "search-with-enhanced-ux"
  | "search-with-dense-vector";

export function Sidebar() {
  const {
    searchQuery,
    setSearchQuery,
    apiRoute,
    setApiRoute,
    selectedYears,
    setSelectedYears,
    selectedCategories,
    setSelectedCategories,
    selectedPriceRanges,
    setSelectedPriceRanges,
    itemsPerPage,
    setItemsPerPage,
    queryTime,
    totalProducts,
    totalPages,
    currentPage,
    docsPerYear,
    categories,
    priceRanges,
    handleSearch,
  } = useSearchStore();

  // Create a debounced search function to avoid too many API calls
  const debouncedSearch = useCallback(() => {
    handleSearch(1);
  }, [handleSearch]);

  const handleApiRouteChange = (value: ApiRoute) => {
    setApiRoute(value);
    if (
      ![
        "search-with-yearly-aggregation",
        "search-with-enhanced-ux",
        "search-with-dense-vector",
      ].includes(value)
    ) {
      setSelectedYears([]);
      setSelectedCategories([]);
      setSelectedPriceRanges([]);
    }
    // Trigger search after changing API route
    debouncedSearch();
  };

  const handleYearChange = (year: string, checked: boolean) => {
    const newSelectedYears = checked
      ? [...selectedYears, year]
      : selectedYears.filter((y) => y !== year);

    setSelectedYears(newSelectedYears);
    // Trigger search after changing year filter
    debouncedSearch();
  };

  const handleCategoryChange = (categoryId: string, checked: boolean) => {
    const newSelectedCategories = checked
      ? [...selectedCategories, categoryId]
      : selectedCategories.filter((c) => c !== categoryId);

    setSelectedCategories(newSelectedCategories);
    // Trigger search after changing category filter
    debouncedSearch();
  };

  const handlePriceRangeChange = (rangeStart: number, checked: boolean) => {
    const newSelectedPriceRanges = checked
      ? [...selectedPriceRanges, rangeStart]
      : selectedPriceRanges.filter((r) => r !== rangeStart);

    setSelectedPriceRanges(newSelectedPriceRanges);
    // Trigger search after changing price range filter
    debouncedSearch();
  };

  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(Number.parseInt(value));
    // Trigger search after changing items per page
    debouncedSearch();
  };

  return (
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
              disabled={useSearchStore.getState().loading}
              className="cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div>
          <Label htmlFor="api-route" className="text-sm font-medium mb-2 block">
            API Route
          </Label>
          <Select value={apiRoute} onValueChange={handleApiRouteChange}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-w-[calc(100vw-2rem)]">
              <SelectItem value="search-using-from">Basic Search</SelectItem>
              <SelectItem value="search-with-yearly-aggregation">
                Search with Yearly Aggregation
              </SelectItem>
              <SelectItem value="search-with-enhanced-ux">
                Search with Enhanced UX
              </SelectItem>
              <SelectItem value="search-with-dense-vector">
                Search with Dense Vector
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

        {(apiRoute === "search-with-yearly-aggregation" ||
          apiRoute === "search-with-enhanced-ux" ||
          apiRoute === "search-with-dense-vector") && (
          <>
            {Object.keys(docsPerYear).length > 0 && (
              <div className="bg-muted p-3 rounded-lg">
                <p className="text-sm font-medium mb-2">Filter by Year</p>
                <div className="space-y-2">
                  {Object.keys(docsPerYear)
                    .sort((a, b) => parseInt(a) - parseInt(b))
                    .map((year) => (
                      <div key={year} className="flex items-center space-x-2">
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

            {categories.length > 0 && (
              <div className="bg-muted p-3 rounded-lg">
                <p className="text-sm font-medium mb-2">Filter by Category</p>
                <div className="space-y-2">
                  {categories
                    .sort((a, b) => b.count - a.count)
                    .map((category) => (
                      <div
                        key={category.categoryId}
                        className="flex items-center space-x-2"
                      >
                        <Checkbox
                          id={`category-${category.categoryId}`}
                          checked={selectedCategories.includes(
                            category.categoryId
                          )}
                          onCheckedChange={(checked) =>
                            handleCategoryChange(category.categoryId, !!checked)
                          }
                        />
                        <Label
                          htmlFor={`category-${category.categoryId}`}
                          className="text-sm text-muted-foreground"
                        >
                          {category.categoryId} ({category.count} products)
                        </Label>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {priceRanges.length > 0 && (
              <div className="bg-muted p-3 rounded-lg">
                <p className="text-sm font-medium mb-2">
                  Filter by Price Range
                </p>
                <div className="space-y-2">
                  {priceRanges
                    .sort((a, b) => a.rangeStart - b.rangeStart)
                    .map((range) => (
                      <div
                        key={range.rangeStart}
                        className="flex items-center space-x-2"
                      >
                        <Checkbox
                          id={`price-${range.rangeStart}`}
                          checked={selectedPriceRanges.includes(
                            range.rangeStart
                          )}
                          onCheckedChange={(checked) =>
                            handlePriceRangeChange(range.rangeStart, !!checked)
                          }
                        />
                        <Label
                          htmlFor={`price-${range.rangeStart}`}
                          className="text-sm text-muted-foreground"
                        >
                          ${range.rangeStart} - ${range.rangeStart + 99} (
                          {range.count} products)
                        </Label>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </>
        )}

        {queryTime !== null && (
          <div className="bg-muted p-3 rounded-lg">
            <p className="text-sm font-medium">Query Time</p>
            <p className="text-lg font-mono text-primary">{queryTime}ms</p>
          </div>
        )}

        {totalPages > 0 && (
          <div className="bg-muted p-3 rounded-lg">
            <p className="text-sm font-medium">Results</p>
            <p className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </p>
            <p className="text-sm text-muted-foreground">
              {useSearchStore.getState().products.length} products shown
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

        {(apiRoute === "search-with-yearly-aggregation" ||
          apiRoute === "search-with-enhanced-ux" ||
          apiRoute === "search-with-dense-vector") && (
          <>
            <div className="bg-muted p-3 rounded-lg">
              <p className="text-sm font-medium">Documents per Year</p>
              {Object.keys(docsPerYear).length > 0 ? (
                <ul className="text-sm text-muted-foreground space-y-1 mt-2">
                  {Object.entries(docsPerYear)
                    .sort(
                      ([yearA], [yearB]) => parseInt(yearA) - parseInt(yearB)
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

            {categories.length > 0 && (
              <div className="bg-muted p-3 rounded-lg">
                <p className="text-sm font-medium">Categories</p>
                <ul className="text-sm text-muted-foreground space-y-1 mt-2">
                  {categories
                    .sort((a, b) => b.count - a.count)
                    .map((category) => (
                      <li
                        key={category.categoryId}
                        className="flex justify-between"
                      >
                        <span>{category.categoryId}</span>
                        <span>{category.count} products</span>
                      </li>
                    ))}
                </ul>
              </div>
            )}

            {priceRanges.length > 0 && (
              <div className="bg-muted p-3 rounded-lg">
                <p className="text-sm font-medium">Price Ranges</p>
                <ul className="text-sm text-muted-foreground space-y-1 mt-2">
                  {priceRanges
                    .sort((a, b) => a.rangeStart - b.rangeStart)
                    .map((range) => (
                      <li
                        key={range.rangeStart}
                        className="flex justify-between"
                      >
                        <span>
                          ${range.rangeStart} - ${range.rangeStart + 99}
                        </span>
                        <span>{range.count} products</span>
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

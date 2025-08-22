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
    itemsPerPage,
    setItemsPerPage,
    queryTime,
    totalProducts,
    totalPages,
    currentPage,
    docsPerYear,
    handleSearch,
  } = useSearchStore();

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
    }
  };

  const handleYearChange = (year: string, checked: boolean) => {
    setSelectedYears(
      checked
        ? [...selectedYears, year]
        : selectedYears.filter((y) => y !== year)
    );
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
            onValueChange={(value) => setItemsPerPage(Number.parseInt(value))}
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
          apiRoute === "search-with-dense-vector") &&
          Object.keys(docsPerYear).length > 0 && (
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
          <div className="bg-muted p-3 rounded-lg">
            <p className="text-sm font-medium">Documents per Year</p>
            {Object.keys(docsPerYear).length > 0 ? (
              <ul className="text-sm text-muted-foreground space-y-1 mt-2">
                {Object.entries(docsPerYear)
                  .sort(([yearA], [yearB]) => parseInt(yearA) - parseInt(yearB))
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
  );
}

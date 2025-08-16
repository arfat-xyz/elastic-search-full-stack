"use client";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, Play, History, Star, Copy, Trash2 } from "lucide-react";
import { ApiEndpoint, RequestHistory } from "@/lib/types";
import { API_ENDPOINTS, CATEGORY_ICONS, METHOD_COLORS } from "@/lib/constant";
import { useApiTesterStore } from "@/lib/zustand";

export function ApiTesterPage() {
  const {
    selectedCategory,
    selectedEndpoint,
    requestBody,
    queryParams,
    setRequestBody,
    setQueryParams,
    setSelectedCategory,
    history,
    setHistory,
    favorites,
    setFavorites,
    pathParams,
    setPathParams,
    response,
    setResponse,
    loading,
    setLoading,
    searchTerm,
    setSearchTerm,
    setSelectedEndpoint,
  } = useApiTesterStore();

  const categories = Array.from(
    new Set(API_ENDPOINTS.map((endpoint) => endpoint.category))
  );

  const filteredEndpoints = API_ENDPOINTS.filter((endpoint) => {
    const matchesSearch =
      endpoint.path.toLowerCase().includes(searchTerm.toLowerCase()) ||
      endpoint.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || endpoint.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const executeRequest = async () => {
    if (!selectedEndpoint) return;

    setLoading(true);
    try {
      let url = useApiTesterStore.getState().baseUrl + selectedEndpoint.path;

      // Replace path parameters
      if (selectedEndpoint.params) {
        selectedEndpoint.params.forEach((param) => {
          url = url.replace(`:${param}`, pathParams[param] || "");
        });
      }

      // Add query parameters
      if (queryParams) {
        url += `?${queryParams}`;
      }

      const options: RequestInit = {
        method: selectedEndpoint.method,
        headers: {
          "Content-Type": "application/json",
        },
      };

      if (selectedEndpoint.body && requestBody) {
        options.body = requestBody;
      }

      const res = await fetch(url, options);
      const data = await res.text();

      setResponse(
        JSON.stringify(
          {
            status: res.status,
            statusText: res.statusText,
            headers: Object.fromEntries(res.headers.entries()),
            body: data ? JSON.parse(data) : null,
          },
          null,
          2
        )
      );

      // Add to history
      const historyItem: RequestHistory = {
        id: Date.now().toString(),
        method: selectedEndpoint.method,
        url,
        timestamp: new Date(),
        status: res.status,
      };
      setHistory((prev) => [historyItem, ...prev.slice(0, 49)]); // Keep last 50
    } catch (error) {
      setResponse(
        JSON.stringify(
          {
            error: error instanceof Error ? error.message : "Unknown error",
          },
          null,
          2
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (endpointPath: string) => {
    setFavorites((prev) =>
      prev.includes(endpointPath)
        ? prev.filter((path) => path !== endpointPath)
        : [...prev, endpointPath]
    );
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="grid grid-cols-12 gap-6">
        {/* Sidebar */}
        <div className="col-span-3">
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="text-lg">API Endpoints</CardTitle>
              <div className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder="Search endpoints..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select
                  value={selectedCategory}
                  onValueChange={setSelectedCategory}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-96">
                <div className="space-y-1 p-4">
                  {filteredEndpoints.map((endpoint, index) => {
                    const Icon =
                      CATEGORY_ICONS[
                        endpoint.category as keyof typeof CATEGORY_ICONS
                      ];
                    const isFavorite = favorites.includes(endpoint.path);

                    return (
                      <div
                        key={index}
                        className={`p-3 rounded-lg cursor-pointer transition-colors border ${
                          selectedEndpoint === endpoint
                            ? "bg-accent text-accent-foreground border-accent"
                            : "hover:bg-muted border-transparent"
                        }`}
                        onClick={() => setSelectedEndpoint(endpoint)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4" />
                            <Badge
                              className={`text-xs ${
                                METHOD_COLORS[endpoint.method]
                              }`}
                            >
                              {endpoint.method}
                            </Badge>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(
                              e: React.MouseEvent<HTMLButtonElement>
                            ) => {
                              e.stopPropagation();
                              toggleFavorite(endpoint.path);
                            }}
                            className="h-6 w-6 p-0 cursor-pointer"
                          >
                            <Star
                              className={`h-3 w-3 ${
                                isFavorite ? "fill-current text-yellow-500" : ""
                              }`}
                            />
                          </Button>
                        </div>
                        <div className="text-sm font-mono text-muted-foreground mb-1">
                          {endpoint.path}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {endpoint.description}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="col-span-9 space-y-6">
          {/* Request Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {selectedEndpoint ? (
                  <>
                    <Badge className={METHOD_COLORS[selectedEndpoint.method]}>
                      {selectedEndpoint.method}
                    </Badge>
                    <span className="font-mono">{selectedEndpoint.path}</span>
                  </>
                ) : (
                  "Select an endpoint to test"
                )}
              </CardTitle>
              {selectedEndpoint && (
                <div className="space-y-2">
                  <CardDescription>
                    {selectedEndpoint.description}
                  </CardDescription>
                  <div className="bg-muted p-3 rounded-lg">
                    <p className="text-sm font-medium mb-1">What it does:</p>
                    <p className="text-sm text-muted-foreground mb-2">
                      {selectedEndpoint.summary}
                    </p>
                    <p className="text-sm font-medium mb-1">Required inputs:</p>
                    <p className="text-sm text-muted-foreground">
                      {selectedEndpoint.inputs}
                    </p>
                  </div>
                </div>
              )}
            </CardHeader>

            {selectedEndpoint && (
              <CardContent className="space-y-4">
                {/* Path Parameters */}
                {selectedEndpoint.params &&
                  selectedEndpoint.params.length > 0 && (
                    <div>
                      <Label className="text-sm font-medium mb-2 block">
                        Path Parameters
                      </Label>
                      <div className="grid grid-cols-2 gap-4">
                        {selectedEndpoint.params.map((param) => (
                          <div key={param}>
                            <Label
                              htmlFor={param}
                              className="text-xs text-muted-foreground"
                            >
                              {param}
                            </Label>
                            <Input
                              id={param}
                              value={pathParams[param] || ""}
                              onChange={(e) =>
                                setPathParams((prev) => ({
                                  ...prev,
                                  [param]: e.target.value,
                                }))
                              }
                              placeholder={`Enter ${param}`}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Query Parameters */}
                <div>
                  <Label
                    htmlFor="query-params"
                    className="text-sm font-medium mb-2 block"
                  >
                    Query Parameters
                  </Label>
                  <Input
                    id="query-params"
                    value={queryParams}
                    onChange={(e) => setQueryParams(e.target.value)}
                    placeholder="key1=value1&key2=value2"
                  />
                </div>

                {/* Request Body */}
                {selectedEndpoint.body && (
                  <div>
                    <Label
                      htmlFor="request-body"
                      className="text-sm font-medium mb-2 block"
                    >
                      Request Body (JSON)
                    </Label>
                    <Textarea
                      id="request-body"
                      value={requestBody}
                      onChange={(e) => setRequestBody(e.target.value)}
                      placeholder="Enter JSON request body..."
                      className="font-mono text-sm min-h-32"
                    />
                  </div>
                )}

                <Button
                  onClick={executeRequest}
                  disabled={loading}
                  className="w-full cursor-pointer"
                >
                  <Play className="h-4 w-4 mr-2" />
                  {loading ? "Sending Request..." : "Send Request"}
                </Button>
              </CardContent>
            )}
          </Card>

          {/* Response Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Response</CardTitle>
                {response && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(response)}
                    className="cursor-pointer"
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {response ? (
                <pre className="bg-muted p-4 rounded-lg overflow-auto text-sm font-mono max-h-96">
                  {response}
                </pre>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No response yet. Send a request to see the response here.
                </div>
              )}
            </CardContent>
          </Card>

          {/* History Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Request History</CardTitle>
                {history.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setHistory([])}
                    className="cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear History
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {history.length > 0 ? (
                <ScrollArea className="h-96">
                  <div className="space-y-2">
                    {history.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <Badge
                            className={
                              METHOD_COLORS[
                                item.method as keyof typeof METHOD_COLORS
                              ]
                            }
                          >
                            {item.method}
                          </Badge>
                          <span className="font-mono text-sm">{item.url}</span>
                          {item.status && (
                            <Badge
                              variant={
                                item.status < 400 ? "default" : "destructive"
                              }
                            >
                              {item.status}
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {item.timestamp.toLocaleTimeString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  No requests in history yet.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

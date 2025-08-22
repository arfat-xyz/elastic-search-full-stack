"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import Image from "next/image";
import { useApiTesterStore } from "@/lib/zustand";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface ApiResponse {
  success: boolean;
  data: {
    query: string;
    page: number;
    results: Array<{
      site: string;
      images: string[];
    }>;
    totalImages: number;
  };
  message: string;
}

export default function ImageSearchComponent() {
  const [query, setQuery] = useState<string>("gta");
  const [page, setPage] = useState<number>(2);
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const { baseUrl } = useApiTesterStore();

  const fetchImages = async () => {
    if (!query.trim() || page < 1) {
      setError("Please enter a valid query and page number (minimum 1).");
      return;
    }

    setLoading(true);
    setError("");
    setData(null);

    try {
      const response = await fetch(
        `${baseUrl}/puppeteer/get-image?query=${encodeURIComponent(
          query
        )}&page=${page}`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const json: ApiResponse = await response.json();
      if (!json.success) {
        throw new Error(json.message || "Search failed");
      }
      setData(json);
    } catch (err) {
      setError((err as Error).message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const downloadImageUrls = () => {
    if (!data) return;

    const allUrls = data.data.results.flatMap((result) => result.images);
    const content = allUrls.map((url) => `"${url}"`).join(",");
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `image_urls_${query}_page${page}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container mx-auto p-4 max-w-7xl">
      <h1 className="text-2xl mb-3 font-bold">
        Get Amazon images by puppeteer scrapping
      </h1>
      <div className="flex flex-col sm:flex-row items-end gap-4 mb-6">
        <div className="w-full sm:w-auto flex-1">
          <Label htmlFor="query" className="mb-2 block">
            Search Query
          </Label>
          <Input
            id="query"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter search query (e.g., gta)"
            className="w-full"
          />
        </div>
        <div className="w-full sm:w-auto">
          <Label htmlFor="page" className="mb-2 block">
            Page Number
          </Label>
          <Input
            id="page"
            type="number"
            min={1}
            value={page}
            onChange={(e) =>
              setPage(Math.max(1, parseInt(e.target.value) || 1))
            }
            placeholder="Page (min 1)"
            className="w-full sm:w-32"
          />
        </div>
        <Button
          onClick={fetchImages}
          disabled={loading}
          className="w-full sm:w-auto cursor-pointer"
        >
          {loading ? "Searching..." : "Search Images"}
        </Button>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading && (
        <div className="space-y-6">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Card key={idx}>
              <CardHeader>
                <Skeleton className="h-6 w-32" />
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <Skeleton
                      key={i}
                      className="aspect-square w-full rounded-lg"
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {data ? (
        <>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <h1 className="text-2xl font-bold">
              Images for &quot;{data.data.query}&quot; - Page {data.data.page}{" "}
              (Total: {data.data.totalImages})
            </h1>
            <Button onClick={downloadImageUrls} variant="outline">
              Download All URLs (TXT)
            </Button>
          </div>

          <div className="space-y-8">
            {data.data.results.map((result, siteIndex) => (
              <Card key={siteIndex}>
                <CardHeader>
                  <CardTitle className="capitalize">{result.site}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {result.images.map((imgUrl, imgIndex) => (
                      <div
                        key={imgIndex}
                        className="relative aspect-square overflow-hidden rounded-lg"
                      >
                        <Image
                          src={imgUrl}
                          alt={`Image from ${result.site} - ${imgIndex + 1}`}
                          fill
                          className="object-cover transition-transform duration-200 hover:scale-105"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          loading="lazy"
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      ) : (
        <>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Backend Process for Amazon Scraping</CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="step-1">
                  <AccordionTrigger>1. API Request Handling</AccordionTrigger>
                  <AccordionContent>
                    The backend receives your request at{" "}
                    <code>
                      /puppeteer/get-image?query={query}&page={page}
                    </code>
                    . It extracts the query ("{query}") and page number ({page}
                    ), defaulting to page 1 if not provided.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="step-2">
                  <AccordionTrigger>2. Browser Setup</AccordionTrigger>
                  <AccordionContent>
                    A headless Puppeteer browser is launched with optimizations
                    to avoid bot detection, such as a realistic user-agent
                    mimicking Chrome on Windows and blocking unnecessary
                    resources like fonts and stylesheets.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="step-3">
                  <AccordionTrigger>3. Scraping Amazon Pages</AccordionTrigger>
                  <AccordionContent>
                    For each page from 1 to {page}, the backend:
                    <ul className="list-disc pl-5 mt-2">
                      <li>
                        Navigates to{" "}
                        <code>
                          https://www.amazon.com/s?k={encodeURIComponent(query)}
                          &page=[page]
                        </code>
                        .
                      </li>
                      <li>
                        Adds a random delay (1–1.5 seconds) to mimic human
                        behavior.
                      </li>
                      <li>
                        Checks for CAPTCHAs or error pages (e.g., HTTP 500/503).
                      </li>
                      <li>Scrolls the page to load dynamic content.</li>
                      <li>
                        Waits for image selectors (<code>img.s-image</code> or{" "}
                        <code>img[data-image-source]</code>).
                      </li>
                      <li>
                        Extracts image URLs, filtering out invalid ones (e.g.,
                        data URLs or error images).
                      </li>
                    </ul>
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="step-4">
                  <AccordionTrigger>4. Result Aggregation</AccordionTrigger>
                  <AccordionContent>
                    Images from all pages are combined into a single list for
                    Amazon. The backend returns a JSON object with:
                    <ul className="list-disc pl-5 mt-2">
                      <li>
                        <code>query</code>: "{query}"
                      </li>
                      <li>
                        <code>page</code>: {page}
                      </li>
                      <li>
                        <code>results</code>: An array with one object for
                        Amazon, containing the site name, image URLs, and any
                        error (e.g., "CAPTCHA detected").
                      </li>
                      <li>
                        <code>totalImages</code>: Total number of images found.
                      </li>
                    </ul>
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="step-5">
                  <AccordionTrigger>5. No Images Case</AccordionTrigger>
                  <AccordionContent>
                    If no images are found (e.g., due to CAPTCHA, error page, or
                    no results), the response includes:
                    <ul className="list-disc pl-5 mt-2">
                      <li>
                        <code>images: []</code> (empty array).
                      </li>
                      <li>
                        <code>error</code>: A message like "CAPTCHA detected" or
                        "img.s-image selector not found".
                      </li>
                      <li>
                        <code>totalImages: 0</code>.
                      </li>
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

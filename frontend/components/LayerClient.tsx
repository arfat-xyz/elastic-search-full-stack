"use client";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApiTesterStore } from "@/lib/zustand";
import { ShoppingCart, Settings } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";

export function NavigationLayer() {
  const { baseUrl, setBaseUrl } = useApiTesterStore();
  const pathname = usePathname();

  return (
    <div className="bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold font-serif text-foreground">
                Elasticsearch API Tester
              </h1>
              <p className="text-muted-foreground">
                Professional interface for testing Elasticsearch server routes
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Label htmlFor="base-url" className="text-sm font-medium">
                Base URL:
              </Label>
              <Input
                id="base-url"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                className="w-64"
                placeholder="http://localhost:4000"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Links */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-2 mb-6">
          <Link
            href="/"
            className={`inline-flex items-center px-4 py-2 border rounded-md text-sm font-medium cursor-pointer transition-colors ${
              pathname === "/"
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-foreground border-muted hover:bg-muted"
            }`}
          >
            <Settings className="h-4 w-4 mr-2" />
            API Tester
          </Link>
          <Link
            href="/search"
            className={`inline-flex items-center px-4 py-2 border rounded-md text-sm font-medium cursor-pointer transition-colors ${
              pathname === "/search"
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-foreground border-muted hover:bg-muted"
            }`}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            Search Products
          </Link>
          <Link
            href="/puppeteer"
            className={`inline-flex items-center px-4 py-2 border rounded-md text-sm font-medium cursor-pointer transition-colors ${
              pathname === "/puppeteer"
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-foreground border-muted hover:bg-muted"
            }`}
          >
            <Settings className="h-4 w-4 mr-2" />
            Puppeteer Images
          </Link>
        </div>
      </div>
    </div>
  );
}

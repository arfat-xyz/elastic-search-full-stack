"use client";

import { Result } from "./search/result";
import { Sidebar } from "./search/sidebar";

export function SearchProductPage() {
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-3">
          <Sidebar />
        </div>
        <div className="col-span-9 space-y-6">
          <Result />
        </div>
      </div>
    </div>
  );
}

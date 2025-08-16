import { ApiTesterPage } from "@/components/ApiTesterComponent";
import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "API Tester | Developer Tools",
  description:
    "Test REST API endpoints with query parameters, path variables, and JSON bodies. View response details, history, and favorites with an interactive UI.",
  keywords: [
    "API tester",
    "REST client",
    "API debugging",
    "API playground",
    "developer tools",
    "request history",
  ],
  openGraph: {
    title: "API Tester - Interactive REST Client",
    description:
      "An interactive API testing tool with endpoint browsing, query builder, request history, and response viewer.",
    type: "website",
    url: "https://yourdomain.com/api-tester",
  },
};

const HomePage = () => {
  return <ApiTesterPage />;
};

export default HomePage;

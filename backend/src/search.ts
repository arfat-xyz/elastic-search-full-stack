import { Request, Response } from "express";
import { elasticClient } from "./connect";
import { sendResponse } from "./response-handler";

/**
 * Performs a basic Elasticsearch search with pagination.
 * @param req - Express request object containing query parameters.
 * @param res - Express response object to send the search results.
 * @returns A JSON response with search results, pagination details, and status.
 */
const searchUsingFrom = async (req: Request, res: Response) => {
  try {
    // Extract query parameters with defaults
    const indexName: string =
      (req.query.indexName as string) || "arfat-e-commerce"; // Elasticsearch index name, defaults to 'arfat-e-commerce'
    const size: number = Number(req.query.size) || 60; // Number of results per page, defaults to 60
    const query: string = (req.query.query as string) || ""; // Search query string, defaults to empty
    const page: number = Number(req.query.page) || 1; // Current page number, defaults to 1

    // Calculate offset for pagination (zero-based index)
    const from: number = (page - 1) * size;

    // Construct Elasticsearch query: use multi_match for text search or match_all for no query
    const searchQuery = query.trim()
      ? {
          multi_match: {
            query,
            fields: ["description", "shortDescription", "name"], // Fields to search in product documents
          },
        }
      : { match_all: {} }; // Return all documents if no query is provided

    // Execute search query using Elasticsearch client
    const result = await elasticClient.search({
      index: indexName,
      query: searchQuery,
      size,
      from,
      track_total_hits: true, // Ensure total hits are included in the response
    });

    // Safely extract total hits, handling different Elasticsearch response formats
    const totalHits =
      typeof result.hits.total === "number"
        ? result.hits.total
        : result.hits.total?.value || 0;

    // Calculate total pages based on total hits and page size
    const totalPages = Math.ceil(totalHits / size);

    // Map search hits to product format expected by frontend
    const products = result.hits.hits.map((hit: any) => ({
      id: hit._id, // Document ID
      ...hit._source, // Spread document fields (e.g., name, description)
    }));

    // Send successful response with search results and pagination metadata
    sendResponse(res, 200, {
      success: true,
      message: query.trim()
        ? "Documents retrieved successfully"
        : "All documents retrieved successfully",
      products,
      totalPages,
      page,
      size,
      index: indexName,
      total: totalHits,
    });
  } catch (error: any) {
    // Log error for debugging
    console.error("Search error:", error);

    // Send error response with empty results
    sendResponse(res, 500, {
      success: false,
      message: "Failed to retrieve documents",
      products: [],
      totalPages: 0,
      error:
        error?.meta?.body?.error?.reason ||
        error.message ||
        "Internal server error",
    });
  }
};

/**
 * Performs an Elasticsearch search with yearly aggregation and optional year filtering.
 * Supports filtering by specific years using range queries on the updatedAt field.
 * @param req - Express request object containing query parameters (indexName, size, query, page, year).
 * @param res - Express response object to send the search results and aggregations.
 * @returns A JSON response with search results, pagination details, yearly aggregations, and status.
 */
const searchWithYearlyAggregation = async (req: Request, res: Response) => {
  try {
    // Extract query parameters with defaults
    const indexName: string =
      (req.query.indexName as string) || "arfat-e-commerce"; // Elasticsearch index name, defaults to 'arfat-e-commerce'
    const size: number = Number(req.query.size) || 60; // Number of results per page, defaults to 60
    const query: string = (req.query.query as string) || ""; // Search query string, defaults to empty
    const page: number = Number(req.query.page) || 1; // Current page number, defaults to 1
    const years: string = (req.query.year as string) || ""; // Comma-separated years (e.g., "2021,2022"), defaults to empty

    // Calculate offset for pagination (zero-based index)
    const from: number = (page - 1) * size;

    // Parse years into an array of integers, filtering out invalid values
    const yearFilter = years
      ? years
          .split(",")
          .map((year) => parseInt(year.trim()))
          .filter((year) => !isNaN(year))
      : []; // Empty array if no valid years provided

    // Construct Elasticsearch query with optional text search and year filter
    const searchQuery = {
      bool: {
        must: query.trim()
          ? [
              {
                multi_match: {
                  query,
                  fields: ["description", "shortDescription", "name"], // Fields to search in product documents
                },
              },
            ]
          : [], // Empty must clause for match_all equivalent
        filter:
          yearFilter.length > 0
            ? yearFilter.map((year) => ({
                range: {
                  updatedAt: {
                    gte: `${year}-01-01`, // Start of the year
                    lte: `${year}-12-31`, // End of the year
                    format: "yyyy-MM-dd", // Date format for range query
                  },
                },
              }))
            : [], // No filters if no years provided
      },
    };

    // Execute search query with yearly aggregation using Elasticsearch client
    const result = await elasticClient.search({
      index: indexName,
      query: searchQuery,
      size,
      from,
      track_total_hits: true, // Ensure total hits are included
      aggs: {
        docs_per_year: {
          date_histogram: {
            field: "updatedAt", // Field for aggregation
            calendar_interval: "year", // Aggregate by year
            format: "yyyy", // Output year format
          },
        },
      },
    });

    // Safely extract total hits, handling different Elasticsearch response formats
    const totalHits =
      typeof result.hits.total === "number"
        ? result.hits.total
        : result.hits.total?.value || 0;

    // Calculate total pages based on total hits and page size
    const totalPages = Math.ceil(totalHits / size);

    // Map search hits to product format expected by frontend
    const products = result.hits.hits.map((hit: any) => ({
      id: hit._id, // Document ID
      ...hit._source, // Spread document fields (e.g., name, description)
    }));

    // Extract yearly aggregation data with type assertion to handle TypeScript
    const docsPerYear =
      (
        result.aggregations?.docs_per_year as {
          buckets: Array<{ key_as_string: string; doc_count: number }>;
        }
      )?.buckets.reduce((acc: { [key: string]: number }, bucket) => {
        acc[bucket.key_as_string] = bucket.doc_count; // Map year to document count
        return acc;
      }, {}) || {}; // Return empty object if no aggregation data

    // Send successful response with search results, pagination, and aggregation data
    sendResponse(res, 200, {
      success: true,
      message: query.trim()
        ? "Documents and yearly aggregation retrieved successfully"
        : "All documents and yearly aggregation retrieved successfully",
      products,
      totalPages,
      page,
      size,
      index: indexName,
      total: totalHits,
      docsPerYear, // Yearly aggregation data (e.g., { "2021": 50, "2022": 30 })
    });
  } catch (error: any) {
    // Log error for debugging
    console.error("Search with aggregation error:", error);

    // Send error response with empty results and aggregation
    sendResponse(res, 500, {
      success: false,
      message: "Failed to retrieve documents or aggregations",
      products: [],
      totalPages: 0,
      docsPerYear: {},
      error:
        error?.meta?.body?.error?.reason ||
        error.message ||
        "Internal server error",
    });
  }
};

// Export search service functions for use in routes
export const SearchServices = { searchUsingFrom, searchWithYearlyAggregation };

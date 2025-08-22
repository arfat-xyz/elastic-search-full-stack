import { Request, Response } from "express";
import { elasticClient } from "./connect";
import { sendResponse } from "./response-handler";
import {
  QueryDslFunctionScoreQuery,
  QueryDslQueryContainer,
} from "@elastic/elasticsearch/lib/api/types";
import generateProducts, { Product } from "./generate-products";
import {
  generateEmbeddingsUsingHuggingface,
  generateEmbeddingsUsingHuggingfaceBulk,
} from "./generateEmbeddings";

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
      (req.query.indexName as string) || "arfat-e-commerce"; // Elasticsearch index name, defaults to 'arfat-e-commerce',arfat-e-commerce-dense-vector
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
/**
 * Performs an Elasticsearch search with enhanced features for user experience.
 * Supports text search, autocomplete, filtering (year, category, price), sorting, and yearly aggregation.
 * @param req - Express request object with query parameters (indexName, query, size, page, year, categoryId, priceMin, priceMax, sort).
 * @param res - Express response object to send search results and aggregations.
 * @returns A JSON response with search results, pagination, aggregations, and status.
 */
const searchWithEnhancedUX = async (req: Request, res: Response) => {
  try {
    // Extract query parameters with defaults
    const indexName: string =
      (req.query.indexName as string) || "arfat-e-commerce";
    const query: string = (req.query.query as string) || "";
    const size: number = Number(req.query.size) || 10;
    const page: number = Number(req.query.page) || 1;
    const years: string = (req.query.year as string) || "";
    const categoryId: string = (req.query.categoryId as string) || "";
    const priceMin: number = Number(req.query.priceMin) || 0;
    const priceMax: number = Number(req.query.priceMax) || Infinity;
    const sort: string = (req.query.sort as string) || "relevance";

    // Calculate pagination offset
    const from: number = (page - 1) * size;

    // Parse year filter
    const yearFilter = years
      ? years
          .split(",")
          .map((year) => parseInt(year.trim()))
          .filter((year) => !isNaN(year))
      : [];

    // Build filter array
    const filters: QueryDslQueryContainer[] = [];
    if (categoryId) {
      filters.push({ term: { categoryId } });
    }
    if (priceMin || priceMax !== Infinity) {
      filters.push({
        range: {
          price: {
            gte: priceMin || 0,
            lte: priceMax !== Infinity ? priceMax : undefined,
          },
        },
      });
    }
    if (yearFilter.length > 0) {
      yearFilter.forEach((year) => {
        filters.push({
          range: {
            updatedAt: {
              gte: `${year}-01-01`,
              lte: `${year}-12-31`,
              format: "yyyy-MM-dd",
            },
          },
        });
      });
    }

    // Define sort options
    const sortOptions: { [key: string]: any } = {
      relevance: [{ _score: { order: "desc" } }],
      priceAsc: [{ price: { order: "asc" } }],
      priceDesc: [{ price: { order: "desc" } }],
      rating: [{ rating: { order: "desc" } }],
      popularity: [{ popularityScore: { order: "desc" } }],
    };

    // Construct search query with proper typing
    const searchQuery: QueryDslQueryContainer = {
      bool: {
        must: query.trim()
          ? [
              {
                function_score: {
                  query: {
                    multi_match: {
                      query,
                      fields: [
                        "name^4",
                        "name.autocomplete^3",
                        "shortDescription^2",
                        "shortDescription.autocomplete^1.5",
                        "description^1",
                        "keywords^1.5",
                      ],
                      type: "best_fields",
                      tie_breaker: 0.3,
                      minimum_should_match: "75%",
                    } as QueryDslQueryContainer["multi_match"],
                  },
                  functions: [
                    {
                      field_value_factor: {
                        field: "popularityScore",
                        factor: 1.5,
                        modifier: "sqrt", // This is fine, as sqrt produces non-negative values
                        missing: 1,
                      },
                    },
                    {
                      field_value_factor: {
                        field: "rating",
                        factor: 0.5,
                        modifier: "ln1p", // Changed from "ln" to "ln1p"
                        missing: 1,
                      },
                    },
                  ],
                  boost_mode: "multiply" as const,
                  score_mode: "sum" as const,
                } as QueryDslFunctionScoreQuery,
              },
            ]
          : [{ match_all: {} }],
        filter: filters.length > 0 ? filters : [],
      },
    };

    // Execute search
    const result = await elasticClient.search({
      index: indexName,
      query: searchQuery,
      size,
      from,
      track_total_hits: true,
      sort: sortOptions[sort] || sortOptions.relevance,
      aggs: {
        docs_per_year: {
          date_histogram: {
            field: "updatedAt",
            calendar_interval: "year",
            format: "yyyy",
          },
        },
        by_category: {
          terms: {
            field: "categoryId",
            size: 10,
          },
        },
        price_ranges: {
          histogram: {
            field: "price",
            interval: 50,
          },
        },
      },
    });

    // Process results
    const totalHits =
      typeof result.hits.total === "number"
        ? result.hits.total
        : result.hits.total?.value || 0;
    const totalPages = Math.ceil(totalHits / size);

    const products = result.hits.hits.map((hit: any) => ({
      id: hit._id,
      score: hit._score,
      ...hit._source,
    }));

    const docsPerYear =
      (
        result.aggregations?.docs_per_year as {
          buckets: Array<{ key_as_string: string; doc_count: number }>;
        }
      )?.buckets.reduce((acc: { [key: string]: number }, bucket) => {
        acc[bucket.key_as_string] = bucket.doc_count;
        return acc;
      }, {}) || {};

    const categories =
      (
        result.aggregations?.by_category as {
          buckets: Array<{ key: string; doc_count: number }>;
        }
      )?.buckets.map((bucket) => ({
        categoryId: bucket.key,
        count: bucket.doc_count,
      })) || [];

    const priceRanges =
      (
        result.aggregations?.price_ranges as {
          buckets: Array<{ key: number; doc_count: number }>;
        }
      )?.buckets.map((bucket) => ({
        rangeStart: bucket.key,
        count: bucket.doc_count,
      })) || [];

    // Send response
    sendResponse(res, 200, {
      success: true,
      message: query.trim()
        ? `Search results for "${query}"`
        : "All products retrieved",
      products,
      totalPages,
      page,
      size,
      index: indexName,
      total: totalHits,
      aggregations: {
        docsPerYear,
        categories,
        priceRanges,
      },
    });
  } catch (error: any) {
    console.error("Search error:", error);
    sendResponse(res, 500, {
      success: false,
      message: "Failed to retrieve search results",
      products: [],
      totalPages: 0,
      aggregations: { docsPerYear: {}, categories: [], priceRanges: [] },
      error:
        error?.meta?.body?.error?.reason ||
        error.message ||
        "Internal server error",
    });
  }
};

// Define BulkOperation type to align with Product and embeddings
type BulkOperation =
  | { index: { _index: string; _id: string } }
  | {
      id: string;
      name: string;
      description: string;
      shortDescription: string;
      price: number;
      categoryId: string;
      images: string[];
      sponsor: string;
      filters: string[];
      keywords: string[];
      rating: number;
      reviewCount: number;
      createdAt: string;
      updatedAt: string;
      popularityScore: number;
      embeddings: number[];
      created_on: string;
    };

const bulkInsertDataIntoDb = async (req: Request, res: Response) => {
  try {
    const indexName: string =
      req?.body?.indexName || "arfat-e-commerce-dense-vector";
    const total: number = req?.body?.total || 60;
    const operations: BulkOperation[] = [];
    const data: Product[] = generateProducts(total);

    // Collect all texts for batch embedding
    const texts = data.map((doc: Product) =>
      JSON.stringify({
        name: doc.name,
        description: doc.description,
        shortDescription: doc.shortDescription,
        keywords: doc.keywords,
      })
    );

    // Generate embeddings in a single API call
    const embeddingsArray = await generateEmbeddingsUsingHuggingfaceBulk(texts);

    // Map embeddings back to products
    data.forEach((doc, index) => {
      operations.push(
        { index: { _index: indexName, _id: doc.id } },
        {
          ...doc,
          embeddings: embeddingsArray[index],
          created_on: new Date().toISOString(),
        }
      );
    });

    const result = await elasticClient.bulk({
      refresh: true,
      operations,
    });

    // Rest of the code remains the same
    if (result.errors) {
      const failedItems = result.items
        .filter((item) => item.index?.error)
        .map((item) => ({
          id: item.index?._id,
          error: item.index?.error?.reason,
        }));

      return sendResponse(res, 207, {
        success: false,
        message: "Some documents failed to index",
        total,
        succeeded: total - failedItems.length,
        failed: failedItems.length,
        errors: failedItems,
      });
    }
    const response = await elasticClient.count({
      index: indexName,
    });
    sendResponse(res, 200, {
      success: true,
      message: "Documents indexed successfully",
      count: total,
      index: indexName,
      response,
    });
  } catch (error: any) {
    console.error("Error inserting dense vector:", error);
    sendResponse(res, 500, {
      success: false,
      message: "Failed to retrieve search results",
      products: [],
      totalPages: 0,
      aggregations: { docsPerYear: {}, categories: [], priceRanges: [] },
      error:
        error?.meta?.body?.error?.reason ||
        error.message ||
        "Internal server error",
    });
  }
};

/**
 * Performs an Elasticsearch dense vector search with enhanced features for user alkot experience.
 * Supports text search, autocomplete, filtering (year, category, price), sorting, and yearly aggregation.
 * Uses dense vector embeddings for similarity search.
 * @param req - Express request object with query parameters (indexName, query, size, page, year, categoryId, priceMin, priceMax, sort).
 * @param res - Express response object to send search results and aggregations.
 * @returns A JSON response with search results, pagination, aggregations, and status.
 */
const denseVectorSearchWithEnhancedUX = async (req: Request, res: Response) => {
  try {
    // Extract query parameters with defaults
    const indexName: string =
      (req.query.indexName as string) || "arfat-e-commerce-dense-vector";
    const query: string = (req.query.query as string) || "";
    const size: number = Number(req.query.size) || 10;
    const page: number = Number(req.query.page) || 1;
    const years: string = (req.query.year as string) || "";
    const categoryId: string = (req.query.categoryId as string) || "";
    const priceMin: number = Number(req.query.priceMin) || 0;
    const priceMax: number = Number(req.query.priceMax) || Infinity;
    const sort: string = (req.query.sort as string) || "relevance";
    console.log({ indexName });
    // Calculate pagination offset
    const from: number = (page - 1) * size;

    // Parse year filter
    const yearFilter = years
      ? years
          .split(",")
          .map((year) => parseInt(year.trim()))
          .filter((year) => !isNaN(year))
      : [];

    // Build filter array
    const filters: QueryDslQueryContainer[] = [];
    if (categoryId) {
      filters.push({ term: { "categoryId.keyword": categoryId } });
    }
    if (priceMin || priceMax !== Infinity) {
      filters.push({
        range: {
          price: {
            gte: priceMin || 0,
            lte: priceMax !== Infinity ? priceMax : undefined,
          },
        },
      });
    }
    if (yearFilter.length > 0) {
      yearFilter.forEach((year) => {
        filters.push({
          range: {
            updatedAt: {
              gte: `${year}-01-01`,
              lte: `${year}-12-31`,
              format: "yyyy-MM-dd",
            },
          },
        });
      });
    }

    // Define sort options
    const sortOptions: { [key: string]: any } = {
      relevance: [{ _score: { order: "desc" } }],
      priceAsc: [{ price: { order: "asc" } }],
      priceDesc: [{ price: { order: "desc" } }],
      rating: [{ rating: { order: "desc" } }],
      popularity: [{ popularityScore: { order: "desc" } }],
    };

    // Generate query embedding for dense vector search
    let queryEmbedding: number[] = [];
    if (query.trim()) {
      const texts = [JSON.stringify({ query })];
      queryEmbedding = (await generateEmbeddingsUsingHuggingfaceBulk(texts))[0];
    }

    // Construct search query with dense vector similarity
    const searchQuery: QueryDslQueryContainer = {
      bool: {
        must: query.trim()
          ? [
              {
                knn: {
                  field: "embeddings",
                  query_vector: queryEmbedding,
                  k: 10,
                  num_candidates: 100,
                },
              },
              {
                function_score: {
                  query: {
                    multi_match: {
                      query,
                      fields: [
                        "name^4",
                        "name.autocomplete^3",
                        "shortDescription^2",
                        "shortDescription.autocomplete^1.5",
                        "description^1",
                        "keywords^1.5",
                      ],
                      type: "best_fields",
                      tie_breaker: 0.3,
                      minimum_should_match: "75%",
                    } as QueryDslQueryContainer["multi_match"],
                  },
                  functions: [
                    {
                      field_value_factor: {
                        field: "popularityScore",
                        factor: 1.5,
                        modifier: "sqrt",
                        missing: 1,
                      },
                    },
                    {
                      field_value_factor: {
                        field: "rating",
                        factor: 0.5,
                        modifier: "ln1p",
                        missing: 1,
                      },
                    },
                  ],
                  boost_mode: "multiply" as const,
                  score_mode: "sum" as const,
                } as QueryDslFunctionScoreQuery,
              },
            ]
          : [{ match_all: {} }],
        filter: filters.length > 0 ? filters : [],
      },
    };

    // Execute search
    const result = await elasticClient.search({
      index: indexName,
      query: searchQuery,
      size,
      from,
      track_total_hits: true,
      sort: sortOptions[sort] || sortOptions.relevance,
      aggs: {
        docs_per_year: {
          date_histogram: {
            field: "updatedAt",
            calendar_interval: "year",
            format: "yyyy",
          },
        },
        by_category: {
          terms: {
            field: "categoryId.keyword", // Use keyword sub-field
            size: 10,
          },
        },
        price_ranges: {
          histogram: {
            field: "price",
            interval: 50,
          },
        },
      },
    });
    // Process results
    const totalHits =
      typeof result.hits.total === "number"
        ? result.hits.total
        : result.hits.total?.value || 0;
    const totalPages = Math.ceil(totalHits / size);

    const products = result.hits.hits.map((hit: any) => ({
      id: hit._id,
      score: hit._score,
      ...hit._source,
    }));

    const docsPerYear =
      (
        result.aggregations?.docs_per_year as {
          buckets: Array<{ key_as_string: string; doc_count: number }>;
        }
      )?.buckets.reduce((acc: { [key: string]: number }, bucket) => {
        acc[bucket.key_as_string] = bucket.doc_count;
        return acc;
      }, {}) || {};

    const categories =
      (
        result.aggregations?.by_category as {
          buckets: Array<{ key: string; doc_count: number }>;
        }
      )?.buckets.map((bucket) => ({
        categoryId: bucket.key,
        count: bucket.doc_count,
      })) || [];

    const priceRanges =
      (
        result.aggregations?.price_ranges as {
          buckets: Array<{ key: number; doc_count: number }>;
        }
      )?.buckets.map((bucket) => ({
        rangeStart: bucket.key,
        count: bucket.doc_count,
      })) || [];

    // Send response
    sendResponse(res, 200, {
      success: true,
      message: query.trim()
        ? `Vector search results for "${query}"`
        : "All products retrieved",
      products,
      totalPages,
      page,
      size,
      index: indexName,
      total: totalHits,
      aggregations: {
        docsPerYear,
        categories,
        priceRanges,
      },
    });
  } catch (error: any) {
    console.error("Vector search error:", error);
    sendResponse(res, 500, {
      success: false,
      message: "Failed to retrieve vector search results",
      products: [],
      totalPages: 0,
      aggregations: { docsPerYear: {}, categories: [], priceRanges: [] },
      error:
        error?.meta?.body?.error?.reason ||
        error.message ||
        "Internal server error",
    });
  }
};

// Export search service functions for use in routes
export const SearchServices = {
  searchUsingFrom,
  searchWithYearlyAggregation,
  searchWithEnhancedUX,
  bulkInsertDataIntoDb,
  denseVectorSearchWithEnhancedUX,
};

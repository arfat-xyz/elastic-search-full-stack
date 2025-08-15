import { Request, Response } from "express";
import { elasticClient } from "./connect";
import { sendResponse } from "./response-handler";
import generateProducts from "./generate-products";

const createIndexForProduct = async (req: Request, res: Response) => {
  try {
    const indexName = req?.body?.indexName || "arfatur-rahman-products";

    await elasticClient.indices.create({
      index: indexName,
      settings: {
        number_of_shards: 3, // Number of pieces the data is split into
        number_of_replicas: 2, // Number of backup copies
        index: {
          // This is usefull for from-size
          max_result_window: 999999999, // ✅ Correct path
        },
        analysis: {
          analyzer: {
            autocomplete_analyzer: {
              type: "custom", // Required for custom analyzer
              tokenizer: "autocomplete_tokenizer",
              filter: ["lowercase", "autocomplete_filter"],
            },
          },
          tokenizer: {
            autocomplete_tokenizer: {
              type: "edge_ngram",
              min_gram: 2,
              max_gram: 15,
              token_chars: ["letter", "digit"],
            },
          },
          filter: {
            autocomplete_filter: {
              type: "edge_ngram",
              min_gram: 2,
              max_gram: 15,
            },
          },
        },
      },
      mappings: {
        properties: {
          id: {
            type: "keyword", // Exact match, not analyzed
          },
          name: {
            type: "text", // Full-text search
            fields: {
              keyword: {
                type: "keyword", // For sorting or exact match
              },
            },
            analyzer: "standard",
          },
          description: {
            type: "text", // Full-text search
            fields: {
              keyword: {
                type: "keyword", // For sorting or exact match
              },
            },
            analyzer: "standard",
          },
          shortDescription: {
            type: "text", // For autocomplete and snippets
            analyzer: "autocomplete_analyzer",
            search_analyzer: "standard", // Use standard analyzer for search
            fields: {
              keyword: {
                type: "keyword", // For exact match
              },
            },
          },
          price: {
            type: "float", // For range queries and sorting
          },
          categoryId: {
            type: "keyword", // For filtering and faceting
          },
          images: {
            type: "keyword", // Not searchable, for display only
            index: false, // Disable indexing to save space
          },
          sponsor: {
            type: "date", // For sorting and filtering by date
          },
          filters: {
            type: "keyword", // For filtering and faceting
          },
          keywords: {
            type: "text", // Full-text search for keywords
            analyzer: "standard",
          },
          rating: {
            type: "float", // Positive percentage for filtering/sorting
          },
          reviewCount: {
            type: "integer", // For filtering/sorting
          },
          createdAt: {
            type: "date", // For sorting and filtering by creation date
          },
          updatedAt: {
            type: "date", // For sorting and filtering by update date
          },
          popularityScore: {
            type: "float", // For sorting and boosting relevance
          },
        },
      },
    });

    const mappingResponse = await elasticClient.indices.get({
      index: indexName,
    });

    sendResponse(res, 200, { mappingResponse });
  } catch (error: any) {
    console.error("Error creating dense vector index:", error);
    res.status(500).json({
      success: false,
      error:
        error?.meta?.body?.error?.reason ||
        error.message ||
        "Failed to create index",
    });
  }
};

const bulkInsertDataIntoDb = async (req: Request, res: Response) => {
  try {
    const indexName: string = req?.body?.indexName || "arfatur-rahman-products";
    const total: number = req?.body?.total || 60;

    // Generate products
    const data = generateProducts(total);

    // Prepare bulk operations
    const operations = data.flatMap((product) => [
      { index: { _index: indexName, _id: product.id } },
      product,
    ]);

    // Perform bulk insert
    const result = await elasticClient.bulk({
      body: operations,
      refresh: "wait_for", // Changed to "wait_for" for immediate searchability; set to false for better performance
    });
    await elasticClient.indices.refresh({ index: indexName });
    // Success response
    return sendResponse(res, 201, {
      success: true,
      message: "Documents indexed successfully",
      count: total,
      index: indexName,
      result: {
        took: result.took,
        itemsIndexed: result.items.length,
        result,
      },
    });
  } catch (error: any) {
    console.error("Error inserting dense vector:", error);
    res.status(500).json({
      success: false,
      error:
        error?.meta?.body?.error?.reason ||
        error.message ||
        "Failed to insert document",
    });
  }
};

const getProductUsingFrom = async (req: Request, res: Response) => {
  // Start time
  const startTime = process.hrtime(); // High-resolution timer

  try {
    const indexName: string =
      typeof req.query.indexName === "string"
        ? req.query.indexName
        : "arfatur-rahman-products";

    const from: number =
      typeof req.query.from === "string" ? parseInt(req.query.from, 10) : 0;

    const size: number =
      typeof req.query.size === "string" ? parseInt(req.query.size, 10) : 60;

    const response = await elasticClient.search({
      index: indexName,
      size,
      from,
      sort: [{ id: "desc" }],
    });

    // Calculate elapsed time
    const elapsed = process.hrtime(startTime);
    const elapsedMs = (elapsed[0] * 1000 + elapsed[1] / 1e6).toFixed(2);

    // Success response
    return sendResponse(res, 201, {
      success: true,
      message: "Products retrieved successfully",
      total: response?.hits.total?.valueOf || 0,
      size,
      take: response?.hits?.hits.length,
      index: indexName,
      timeTakenMs: elapsedMs + " ms",
      result: response,
    });
  } catch (error: any) {
    const elapsed = process.hrtime(startTime);
    const elapsedMs = (elapsed[0] * 1000 + elapsed[1] / 1e6).toFixed(2);

    console.error(`Error after ${elapsedMs} ms:`, error);
    res.status(500).json({
      success: false,
      timeTakenMs: elapsedMs + " ms",
      error:
        error?.meta?.body?.error?.reason ||
        error.message ||
        "Failed to insert document",
    });
  }
};
const getProductUsingSearchAfter = async (req: Request, res: Response) => {
  const startTime = process.hrtime(); // High-resolution timer

  try {
    const indexName: string =
      typeof req.query.indexName === "string"
        ? req.query.indexName
        : "arfatur-rahman-products";

    const search_after =
      typeof req.query.search_after === "string"
        ? [req.query.search_after] // make it an array
        : undefined;

    const size: number =
      typeof req.query.size === "string" ? parseInt(req.query.size, 10) : 60;

    const response = await elasticClient.search({
      index: indexName,
      size,
      ...(search_after ? { search_after } : {}),
      sort: [{ id: "desc" }],
      track_total_hits: true, // ✅ force exact count
    });

    // Get the search_after value for the next page
    const lastHit = response.hits.hits[response.hits.hits.length - 1];
    const nextSearchAfter = lastHit ? lastHit.sort : null;

    const elapsed = process.hrtime(startTime);
    const elapsedMs = (elapsed[0] * 1000 + elapsed[1] / 1e6).toFixed(2);

    return res.status(200).json({
      success: true,
      total: response?.hits?.total || 0,
      size,
      take: response?.hits?.hits.length,
      index: indexName,
      timeTakenMs: elapsedMs + " ms",
      nextSearchAfter, // send for frontend to use in the next request
      result: response.hits.hits,
    });
  } catch (error: any) {
    const elapsed = process.hrtime(startTime);
    const elapsedMs = (elapsed[0] * 1000 + elapsed[1] / 1e6).toFixed(2);

    console.error(`Error after ${elapsedMs} ms:`, error);
    res.status(500).json({
      success: false,
      timeTakenMs: elapsedMs + " ms",
      error:
        error?.meta?.body?.error?.reason ||
        error.message ||
        "Failed to retrieve products",
    });
  }
};
const getProductUsingSearchScroll = async (req: Request, res: Response) => {
  const startTime = process.hrtime(); // High-resolution timer

  try {
    const indexName = req?.body?.indexName || "arfatur-rahman-products";
    const size = parseInt(req.query.size as string) || 100;
    const scrollId =
      typeof req.query.scrollId === "string" ? req.query.scrollId : undefined;

    let response;
    if (scrollId) {
      // Use scroll if scrollId is provided
      response = await elasticClient.scroll({
        scroll_id: scrollId,
        scroll: "1m",
      });
    } else {
      // Use search if no scrollId
      response = await elasticClient.search({
        index: indexName,
        scroll: "1m", // Keep scroll context for 1 minute
        size,
        query: { match_all: {} },
      });
    }

    const nextScrollId = response._scroll_id;

    const elapsed = process.hrtime(startTime);
    const elapsedMs = (elapsed[0] * 1000 + elapsed[1] / 1e6).toFixed(2);

    return res.status(200).json({
      success: true,
      total: response?.hits?.total || 0,
      size,
      take: response?.hits?.hits.length,
      index: indexName,
      timeTakenMs: elapsedMs + " ms",
      nextScrollId, // send for frontend to use in the next request
      result: response.hits.hits,
    });
  } catch (error: any) {
    const elapsed = process.hrtime(startTime);
    const elapsedMs = (elapsed[0] * 1000 + elapsed[1] / 1e6).toFixed(2);

    console.error(`Error after ${elapsedMs} ms:`, error);
    res.status(500).json({
      success: false,
      timeTakenMs: elapsedMs + " ms",
      error:
        error?.meta?.body?.error?.reason ||
        error.message ||
        "Failed to retrieve products",
    });
  }
};

const getProductUsingSearchAfterWithPIT = async (
  req: Request,
  res: Response
) => {
  const startTime = process.hrtime();

  try {
    const indexName =
      (req?.query?.indexName as string) || "arfatur-rahman-products";
    const size = parseInt(req.query.size as string) || 60;
    const pitId = req.query.pitId as string | undefined;

    // Parse search_after to ensure it's a single value (string or number) or undefined
    let search_after: string[] | undefined;
    if (req.query.search_after) {
      if (typeof req.query.search_after === "string") {
        search_after = [req.query.search_after];
      } else if (Array.isArray(req.query.search_after)) {
        search_after = [req.query.search_after[0] as string];
      } else {
        search_after = undefined;
      }
    } else {
      search_after = undefined;
    }

    // Open a new Point-in-Time if no pitId is provided
    let pitResponse;
    if (!pitId) {
      pitResponse = await elasticClient.openPointInTime({
        index: indexName,
        keep_alive: "1m",
      });
    }

    // Use existing pitId or newly created pitResponse.id
    const effectivePitId = pitId || pitResponse?.id;

    // Ensure effectivePitId is defined
    if (!effectivePitId) {
      throw new Error("No valid PIT ID available");
    }

    // Search with PIT
    const response = await elasticClient.search({
      pit: { id: effectivePitId, keep_alive: "1m" },
      size,
      ...(search_after ? { search_after } : {}),
      sort: [{ id: "desc" }],
      track_total_hits: true,
    });

    const lastHit = response.hits.hits[response.hits.hits.length - 1];
    const nextSearchAfter = lastHit ? lastHit.sort : null;

    const elapsed = process.hrtime(startTime);
    const elapsedMs = (elapsed[0] * 1000 + elapsed[1] / 1e6).toFixed(2);

    return sendResponse(res, 200, {
      success: true,
      total: response.hits.total?.valueOf() || 0,
      size,
      take: response.hits.hits.length,
      index: indexName,
      timeTakenMs: elapsedMs + " ms",
      nextSearchAfter,
      pitId: effectivePitId, // Return the PIT ID (new or reused)
      result: response.hits.hits,
    });
  } catch (error: any) {
    const elapsed = process.hrtime(startTime);
    const elapsedMs = (elapsed[0] * 1000 + elapsed[1] / 1e6).toFixed(2);
    console.error("Error after", elapsedMs, "ms:", error);
    return sendResponse(res, 500, {
      success: false,
      timeTakenMs: elapsedMs + " ms",
      error: error.message || "Failed to retrieve products",
    });
  }
};

export const PaginationServices = {
  createIndexForProduct,
  bulkInsertDataIntoDb,
  getProductUsingFrom,
  getProductUsingSearchAfter,
  getProductUsingSearchScroll,
  getProductUsingSearchAfterWithPIT,
};

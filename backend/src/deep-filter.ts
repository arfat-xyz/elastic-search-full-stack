import { Request, Response } from "express";
import { sendResponse } from "./response-handler";
import generateClothingProducts from "./generate-cloths-products";
import { elasticClient } from "./connect";

type BulkOperation =
  | { index: { _index: string; _id: string } }
  | {
      id: string;
      brand: string;
      color: string;
      model: string;
    };

// Inserts multiple clothing product documents into Elasticsearch in bulk.
// Uses generateClothingProducts to create documents with brand, color, and model.
// Handles errors and returns a summary of successful and failed operations.
const bulkInsertDataIntoDb = async (req: Request, res: Response) => {
  try {
    const indexName: string = req?.body?.indexName || `arfatur-rahman-cloths`;
    const total: number = req?.body?.total || 60;
    const operations: BulkOperation[] = [];

    // Generate clothing products and prepare bulk operations
    const data = generateClothingProducts(total);
    await Promise.all(
      data.map(async (doc) => {
        operations.push(
          { index: { _index: indexName, _id: doc.id } },
          {
            id: doc.id,
            brand: doc.brand,
            color: doc.color,
            model: doc.model,
          }
        );
      })
    );

    // Execute bulk insert operation
    const result = await elasticClient.bulk({
      refresh: true,
      operations,
    });

    // Handle errors in bulk operation
    if (result.errors) {
      const failedItems = result.items
        .filter((item) => item.index?.error)
        .map((item) => ({
          id: item.index?._id,
          error: item.index?.error?.reason,
        }));

      return res.status(207).json({
        success: false,
        message: "Some documents failed to index",
        total: total,
        succeeded: total - failedItems.length,
        failed: failedItems.length,
        errors: failedItems,
      });
    }

    // Return success response with operation details
    sendResponse(res, 200, {
      success: true,
      message: "Documents indexed successfully",
      count: total,
      index: indexName,
      result,
    });
  } catch (error: any) {
    console.error("Error inserting clothing products:", error);
    res.status(500).json({
      success: false,
      error:
        error?.meta?.body?.error?.reason ||
        error.message ||
        "Failed to insert document",
    });
  }
};

// Retrieves clothing products filtered by the brand "Adidas".
// Uses a simple boolean query with a term filter on the brand field.
const simpleFilter = async (req: Request, res: Response) => {
  try {
    const indexName: string =
      (req?.query?.indexName as string) || `arfatur-rahman-cloths`;
    const total: number = parseInt(req?.query?.total as string) || 60;
    // Search for documents where brand is "Adidas"
    const result = await elasticClient.search({
      index: indexName,
      query: {
        bool: {
          filter: [
            {
              term: {
                brand: "adidas",
              },
            },
          ],
        },
      },
      size: total,
      track_total_hits: true, // ✅ force exact count
    });

    // Return filtered documents
    sendResponse(res, 200, {
      success: true,
      message: "Documents retrieved successfully",
      count: total,
      index: indexName,
      result,
    });
  } catch (error: any) {
    console.error("Error retrieving clothing products:", error);
    res.status(500).json({
      success: false,
      error:
        error?.meta?.body?.error?.reason ||
        error.message ||
        "Failed to retrieve documents",
    });
  }
};

// Retrieves clothing products filtered by both brand "Adidas" and color "grey".
// Uses a boolean query with multiple term filters for precise matching.
const applyMultipleFilters = async (req: Request, res: Response) => {
  try {
    const indexName: string = req?.body?.indexName || `arfatur-rahman-cloths`;
    const total: number = req?.body?.total || 60;

    // Search for documents where brand is "Adidas" and color is "grey"
    const result = await elasticClient.search({
      index: indexName,
      query: {
        bool: {
          filter: [
            {
              term: {
                color: "grey",
              },
            },
            {
              term: {
                brand: "adidas",
              },
            },
          ],
        },
      },
    });

    // Return filtered documents
    sendResponse(res, 200, {
      success: true,
      message: "Documents retrieved successfully",
      count: total,
      index: indexName,
      result,
    });
  } catch (error: any) {
    console.error("Error retrieving clothing products:", error);
    res.status(500).json({
      success: false,
      error:
        error?.meta?.body?.error?.reason ||
        error.message ||
        "Failed to retrieve documents",
    });
  }
};

// Applies filters, aggregations, and post-filters to clothing products.
// Filters by brand "Gucci", aggregates document counts by color,
// counts models for red-colored items, and post-filters results to only include red items.
const filtersAggrPostFilterc = async (req: Request, res: Response) => {
  try {
    const indexName: string = req?.body?.indexName || `arfatur-rahman-cloths`;
    const total: number = req?.body?.total || 60;

    // Search with brand filter, color and model aggregations, and post-filter for red color
    const result = await elasticClient.search({
      index: indexName,
      query: {
        bool: {
          filter: {
            term: {
              brand: "gucci",
            },
          },
        },
      },
      aggs: {
        colors: {
          terms: {
            field: "color.keyword",
          },
        },
        color_red: {
          filter: {
            term: {
              "color.keyword": "red",
            },
          },
          aggs: {
            models: {
              terms: {
                field: "model.keyword",
              },
            },
          },
        },
      },
      post_filter: {
        term: {
          color: "red",
        },
      },
    });

    // Return documents with aggregation results
    sendResponse(res, 200, {
      success: true,
      message: "Documents retrieved successfully",
      count: total,
      index: indexName,
      result,
    });
  } catch (error: any) {
    console.error("Error retrieving clothing products:", error);
    res.status(500).json({
      success: false,
      error:
        error?.meta?.body?.error?.reason ||
        error.message ||
        "Failed to retrieve documents",
    });
  }
};

export const DeepFiltersServices = {
  bulkInsertDataIntoDb,
  simpleFilter,
  applyMultipleFilters,
  filtersAggrPostFilterc,
};

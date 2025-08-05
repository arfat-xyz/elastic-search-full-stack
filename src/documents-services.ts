import { Request, Response } from "express";
import { elasticClient } from "./connect";
import { sendResponse } from "./response-handler";
import { QueryDslOperator } from "@elastic/elasticsearch/lib/api/types";

const createDocument = async (req: Request, res: Response) => {
  try {
    const { indexName = "arfat", id, title, text } = req.body;

    // Input validation
    if (!id || !title || !text) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: 'id', 'title', and 'text'",
      });
    }

    const result = await elasticClient.index({
      index: indexName,
      id,
      document: {
        title,
        text,
        created_on: new Date().toISOString(),
      },
    });

    sendResponse(res, 200, {
      success: true,
      message: "Document created successfully",
      documentId: id,
      result,
    });
  } catch (error) {
    console.error("Elasticsearch Error:", error);
    res.status(500).json({
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to create document",
    });
  }
};
const updateADocument = async (req: Request, res: Response) => {
  try {
    const { indexName = "arfat", id, ...rest } = req.body;

    // Validate required 'id' field
    if (!id) {
      return res.status(400).json({
        success: false,
        error: "Missing required field: 'id'",
      });
    }

    // Build the dynamic document from all other fields
    const updatedDocument = {
      ...rest,
      updated_on: new Date().toISOString(), // Optional: track update time
    };

    // Use the Elasticsearch index API to upsert the document
    const result = await elasticClient.index({
      index: indexName,
      id,
      document: updatedDocument,
    });

    // Respond with success
    sendResponse(res, 200, {
      success: true,
      message: "Document updated (or created) successfully",
      documentId: id,
      result,
    });
  } catch (error) {
    console.error("Elasticsearch Error:", error);
    res.status(500).json({
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to update document",
    });
  }
};

const createBulkDocuments = async (req: Request, res: Response) => {
  try {
    const indexName = req.body.indexName ?? "arfat";
    const documents = req.body.documents;

    if (!Array.isArray(documents) || documents.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Request body must include a non-empty 'documents' array.",
      });
    }

    const operations = [];
    const validationErrors = [];

    for (const [index, doc] of documents.entries()) {
      const { id, title, text } = doc;

      // Validate required fields
      if (!id || !title || !text) {
        validationErrors.push({
          documentIndex: index,
          documentId: id || "missing",
          error: "Missing required fields: id, title, or text",
        });
        continue;
      }

      operations.push(
        { index: { _index: indexName, _id: id } },
        {
          title,
          text,
          created_on: new Date().toISOString(),
        }
      );
    }

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        error: "Validation errors in some documents",
        details: validationErrors,
        validDocumentsCount: operations.length / 2,
      });
    }

    const result = await elasticClient.bulk({
      refresh: true,
      operations,
    });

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
        total: documents.length,
        succeeded: documents.length - failedItems.length,
        failed: failedItems.length,
        errors: failedItems,
      });
    }

    sendResponse(res, 200, {
      success: true,
      message: "Documents indexed successfully",
      count: documents.length,
      index: indexName,
    });
  } catch (error) {
    console.error("Elasticsearch Error:", error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Bulk indexing failed",
    });
  }
};
const handleBulkOperations = async (req: Request, res: Response) => {
  try {
    // Get index name or fallback to 'arfat'
    const indexName = req.body.indexName ?? "arfat";
    const documents = req.body.documents;

    // Validate that documents is a non-empty array
    if (!Array.isArray(documents) || documents.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Request body must include a non-empty 'documents' array.",
      });
    }

    const operations = []; // To store all bulk operation instructions
    const validationErrors: any[] = []; // To collect validation issues

    // Loop through each document
    for (const [i, doc] of documents.entries()) {
      const {
        operation = "index", // Default operation is 'index'
        id,
        ...data // The rest of the document fields
      } = doc;

      // 'id' is required for all operations except 'create'
      if (!id && operation !== "create") {
        validationErrors.push({
          index: i,
          error: "Missing 'id' for operation '" + operation + "'",
        });
        continue;
      }

      // Only allow valid operations
      if (!["index", "create", "update", "delete"].includes(operation)) {
        validationErrors.push({
          index: i,
          id,
          error: `Invalid operation: '${operation}'`,
        });
        continue;
      }

      // Build bulk operations depending on the type
      switch (operation) {
        case "index":
        case "create":
          // For 'index' and 'create', push operation + full document
          operations.push(
            { [operation]: { _index: indexName, _id: id } },
            data
          );
          break;

        case "update":
          // For 'update', ensure data is present
          if (!data || Object.keys(data).length === 0) {
            validationErrors.push({
              index: i,
              id,
              error: "Update operation requires fields to update",
            });
            continue;
          }

          // Push 'update' instruction and partial document using 'doc'
          operations.push(
            { update: { _index: indexName, _id: id } },
            { doc: data }
          );
          break;

        case "delete":
          // Push 'delete' instruction only
          operations.push({ delete: { _index: indexName, _id: id } });
          break;
      }
    }

    // If there are any validation errors, return them
    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        error: "Validation errors in request",
        validationErrors,
        validOperations: operations.length,
      });
    }

    // Execute the bulk operation
    const result = await elasticClient.bulk({
      refresh: true,
      operations,
    });

    // Check if any operation in the bulk failed
    const failedItems = result.items.filter((item: any) => {
      const op = Object.keys(item)[0];
      return item[op]?.error;
    });

    // If there are failures, return them with 207 Multi-Status
    if (failedItems.length > 0) {
      return res.status(207).json({
        success: false,
        message: "Some operations failed",
        total: documents.length,
        succeeded: documents.length - failedItems.length,
        failed: failedItems.length,
        errors: failedItems.map((item: any) => {
          const op = Object.keys(item)[0];
          return {
            operation: op,
            id: item[op]?._id,
            error: item[op]?.error?.reason,
          };
        }),
      });
    }

    // If everything succeeded, return success response
    sendResponse(res, 200, {
      success: true,
      message: "Bulk operations executed successfully",
      count: documents.length,
      operations,
      operationsLength: operations.length,
      documents,
    });
  } catch (error) {
    console.error("Bulk error:", error);

    // Handle unknown or unexpected error
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Bulk operation failed",
    });
  }
};

const getAllDocsUsingSearch = async (req: Request, res: Response) => {
  try {
    // Extract index name from route parameters
    const indexName = req?.params?.indexName;

    // Extract optional title query parameter (e.g., /indexName?title=xyz)
    const searchTitle = req.query.title as string | undefined;

    // If no index name is provided, throw error
    if (!indexName) {
      throw new Error("Index name is required");
    }

    // Build the Elasticsearch query:
    // If 'title' query param exists, perform a match query on 'title' field
    // Otherwise, perform a match_all query to retrieve all documents
    const query = searchTitle
      ? {
          match: {
            title: {
              query: searchTitle,
              operator: "and" as QueryDslOperator, // Enforces all terms must match
            },
          },
        }
      : { match_all: {} };

    // Perform the search using Elasticsearch client
    const result = await elasticClient.search({
      index: indexName, // The index to search
      scroll: "30s", // Keep the search context alive for scrolling
      size: 1000, // Number of documents to retrieve per scroll page
      query, // The query built above
    });

    // Send search results back in response
    sendResponse(res, 200, result);
  } catch (error) {
    // Log error in the console for debugging
    console.error("Search error:", error);

    // Send a 500 response with error message
    res.status(500).json({
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to fetch documents",
    });
  }
};
const getADocUsingId = async (req: Request, res: Response) => {
  try {
    // Get the index name from the route parameters
    const indexName = req?.params?.indexName;

    // Get the document ID from query parameters, fallback to "item_5" if not provided
    const id = (req.query.id as string) ?? "item_5";

    // Ensure an index name was provided
    if (!indexName) {
      throw new Error("Index name is required");
    }

    // Fetch a single document from Elasticsearch using its ID
    const result = await elasticClient.get({
      index: indexName,
      id,
    });

    // Return the retrieved document in the response
    sendResponse(res, 200, result);
  } catch (error) {
    // Log the error to the console for debugging
    console.error("Search error:", error);

    // Respond with a 500 error and appropriate message
    res.status(500).json({
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to fetch document",
    });
  }
};
const deleteADocUsingId = async (req: Request, res: Response) => {
  try {
    // Extract the index name from route parameters
    const indexName = req?.params?.indexName;

    // Extract the document ID from the request body
    const id = req.body.id;

    // Validate required parameters
    if (!indexName) {
      throw new Error("Index name is required");
    }

    if (!id) {
      throw new Error("Document ID is required");
    }

    // Attempt to delete the document from the specified index
    const result = await elasticClient.delete({
      index: indexName,
      id,
    });

    // Respond with the result of the deletion
    sendResponse(res, 200, {
      success: true,
      message: `Document with ID '${id}' deleted successfully`,
      result,
    });
  } catch (error) {
    // Log error for debugging
    console.error("Delete error:", error);

    // Send error response
    res.status(500).json({
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to delete document",
    });
  }
};

const checkADocumentExist = async (req: Request, res: Response) => {
  try {
    // Extract the index name from the route parameters
    const indexName = req?.params?.indexName;

    // Extract the document ID from query parameters, defaulting to "item_5" if not provided
    const id = (req.query.id as string) ?? "item_5";

    // Validate that an index name was provided
    if (!indexName) {
      throw new Error("Index name is required");
    }

    // Use Elasticsearch's exists API to check if the document exists
    const result = await elasticClient.exists({
      index: indexName,
      id,
    });

    // Return the existence result in the response (true or false)
    sendResponse(res, 200, { exists: result });
  } catch (error) {
    // Log the error for debugging
    console.error("Exists check error:", error);

    // Send a 500 error response with a relevant message
    res.status(500).json({
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to check document existence",
    });
  }
};

const getAllDocsCount = async (req: Request, res: Response) => {
  try {
    // Extract the index name from route parameters
    const indexName = req?.params?.indexName;

    // Validate that an index name was provided
    if (!indexName) {
      throw new Error("Index name is required");
    }

    // Use Elasticsearch's count API to get the total number of documents in the index
    const count = await elasticClient.cat.count({
      index: indexName,
      format: "json",
    });

    // Optionally log the count for debugging
    console.log("Document count:", count);

    // Send the count result back in the response
    sendResponse(res, 200, count);
  } catch (error) {
    // Log any error that occurs during the request
    console.error("Count error:", error);

    // Send an error response with appropriate status and message
    res.status(500).json({
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to fetch document count",
    });
  }
};

export const DocumentsServices = {
  createDocument,
  createBulkDocuments,
  getAllDocsUsingSearch,
  getADocUsingId,
  getAllDocsCount,
  checkADocumentExist,
  updateADocument,
  deleteADocUsingId,
  handleBulkOperations,
};

import { Request, Response } from "express";
import { elasticClient } from "./connect";
import { sendResponse } from "./response-handler";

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

export const DocumentsServices = { createDocument, createBulkDocuments };

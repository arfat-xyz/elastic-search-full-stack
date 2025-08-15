import { Request, Response } from "express";
import { sendResponse } from "./response-handler";
import { elasticClient } from "./connect";

const createIndexForDenseVector = async (req: Request, res: Response) => {
  try {
    const indexName = req?.body?.indexName || "arfatur-rahman-dense-vector";

    await elasticClient.indices.create({
      index: indexName,
      mappings: {
        properties: {
          my_vector: {
            type: "dense_vector",
            dims: 5,
          },
          name: {
            type: "text",
          },
        },
      },
    });

    const mappingResponse = await elasticClient.indices.getMapping({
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

const insertIntoDenseVector = async (req: Request, res: Response) => {
  try {
    const indexName = req?.body?.indexName || "arfatur-rahman-dense-vector";
    let my_vector = req?.body?.my_vector || [23, 55, 343, 5, 1];
    const name = req?.body?.name || "arfatur Rahman";
    const id = req?.body?.id;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: "Missing required field: 'id'",
      });
    }

    // Parse if vector comes as JSON string
    if (typeof my_vector === "string") {
      try {
        my_vector = JSON.parse(my_vector);
      } catch {
        return res.status(400).json({
          success: false,
          error: "'my_vector' must be a valid JSON array of numbers",
        });
      }
    }

    // Validate array format
    if (
      !Array.isArray(my_vector) ||
      !my_vector.every((n) => typeof n === "number")
    ) {
      return res.status(400).json({
        success: false,
        error: "'my_vector' must be an array of numbers",
      });
    }
    // Check if ID exists
    const exists = await elasticClient.exists({ index: indexName, id });
    if (exists) {
      return res.status(409).json({
        success: false,
        error: `Document with id '${id}' already exists`,
      });
    }

    const response = await elasticClient.create({
      index: indexName,
      id,
      document: {
        my_vector,
        name,
      },
    });

    sendResponse(res, 200, { response }, "Document inserted successfully");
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

export const DenseVectorServices = {
  createIndexForDenseVector,
  insertIntoDenseVector,
};

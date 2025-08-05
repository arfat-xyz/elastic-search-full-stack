import { Request, Response } from "express";
import { elasticClient } from "./connect";
import { sendResponse } from "./response-handler";

// Controllers
const getRoot = (_: Request, res: Response) => {
  res.send("Assalamualikum");
};

// crteate index on elastic search
const createIndex = async (req: Request, res: Response) => {
  try {
    const result = await elasticClient.indices.create({
      index: req?.body?.indexName ?? "arfat",
      settings: {
        number_of_shards: 3, // Number of pieces the data is split into
        number_of_replicas: 2, // Number of backup copies
      },
    });

    sendResponse(res, 200, result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Failed to create index",
    });
  }
};

const createIndexWithPutMapping = async (req: Request, res: Response) => {
  try {
    const indexName = req.body.indexName ?? "arfat";
    const properties = req.body.properties;

    // Validate inputs
    if (!indexName || typeof indexName !== "string") {
      return res.status(400).json({
        success: false,
        error: "Invalid or missing 'indexName'.",
      });
    }

    if (
      !properties ||
      typeof properties !== "object" ||
      Array.isArray(properties) ||
      Object.keys(properties).length === 0
    ) {
      return res.status(400).json({
        success: false,
        error:
          "Invalid or missing 'properties'. It must be a non-empty object.",
      });
    }

    // Ensure index exists before applying mapping
    const exists = await elasticClient.indices.exists({ index: indexName });
    if (!exists) {
      // Create index first
      await elasticClient.indices.create({ index: indexName });
    }

    // Apply mapping
    const result = await elasticClient.indices.putMapping({
      index: indexName,
      properties,
    });

    sendResponse(res, 200, result);
  } catch (error) {
    console.error("Mapping Error:", error);
    res.status(500).json({
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to create mapping",
    });
  }
};
const createIndexWithPutMappingWithAllDataTypes = async (
  req: Request,
  res: Response
) => {
  try {
    const indexName = req.body.indexName ?? "arfatur-rahman";
    const properties = req.body.properties;

    // Validate inputs
    if (!indexName || typeof indexName !== "string") {
      return res.status(400).json({
        success: false,
        error: "Invalid or missing 'indexName'.",
      });
    }

    if (
      !properties ||
      typeof properties !== "object" ||
      Array.isArray(properties) ||
      Object.keys(properties).length === 0
    ) {
      return res.status(400).json({
        success: false,
        error:
          "Invalid or missing 'properties'. It must be a non-empty object.",
      });
    }

    // Ensure index exists before applying mapping
    const exists = await elasticClient.indices.exists({ index: indexName });
    if (!exists) {
      // Create index first
      await elasticClient.indices.create({ index: indexName });
    }

    // Apply mapping with all field data types
    const result = await elasticClient.indices.putMapping({
      index: indexName,
      properties: {
        binary_field: { type: "binary" },
        boolean_field: { type: "boolean" },
        long_field: { type: "long" },
        integer_field: { type: "integer" },
        byte_field: { type: "byte" },
        short_field: { type: "short" },
        float_field: { type: "float" },
        double_field: { type: "double" },
        date_field: { type: "date" },
        keyword_field: { type: "keyword" },
        object_field: {
          type: "object",
          properties: {
            region: { type: "keyword" },
            manager: {
              type: "object",
              properties: {
                age: { type: "integer" },
                name: {
                  type: "object",
                  properties: {
                    first: { type: "keyword" },
                    last: { type: "keyword" },
                  },
                },
              },
            },
          },
        },
        flattened_field: { type: "flattened" },
        nested_field: {
          type: "nested",
          properties: {
            group: { type: "keyword" },
            user: {
              type: "nested",
              properties: {
                first: { type: "keyword" },
                last: { type: "keyword" },
              },
            },
          },
        },
        text_field: { type: "text" },
        completion_field: { type: "completion" },
        geo_point_field: { type: "geo_point" },
        geo_shape_field: { type: "geo_shape" },
        point_field: { type: "point" },
        shape_field: { type: "shape" },
      },
    });

    sendResponse(res, 200, result);
  } catch (error) {
    console.error("Mapping Error:", error);
    res.status(500).json({
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to create mapping",
    });
  }
};
// Update index settings
const updateIndex = async (req: Request, res: Response) => {
  try {
    const { settings } = req.body;
    const { indexName } = req.params;
    if (!indexName || !settings) {
      throw new Error("Index name and settings are required");
    }

    const result = await elasticClient.indices.putSettings({
      index: indexName,
      body: {
        settings: settings, // Example: { number_of_replicas: 3 }
      },
    });

    sendResponse(res, 200, result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Failed to update index",
    });
  }
};

// delete index on elastic search
const deleteIndex = async (req: Request, res: Response) => {
  try {
    const result = await elasticClient.indices.delete({
      index: req?.body?.indexName ?? "arfat",
    });

    sendResponse(res, 200, result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete index",
    });
  }
};

// Get all indexes details
const getAllIndexDetails = async (req: Request, res: Response) => {
  try {
    const result = await elasticClient.indices.get({
      index: "*", // Wildcard to get all indices
    });

    sendResponse(res, 200, result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to get all indices",
    });
  }
};

// Get one index indexes details
export const getOneIndexDetails = async (req: Request, res: Response) => {
  try {
    const indexName = req?.params?.indexName;
    if (!indexName) {
      throw new Error("Index name is required");
    }
    const result = await elasticClient.indices.get({
      index: indexName,
    });

    sendResponse(res, 200, result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to get index details",
    });
  }
};
 const checkOneIndexExist = async (req: Request, res: Response) => {
  try {
    const indexName = req?.params?.indexName;
    if (!indexName) {
      throw new Error("Index name is required");
    }
    const result = await elasticClient.indices.exists({
      index: indexName,
    });

    sendResponse(res, 200, result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to get index details",
    });
  }
};
const getOneMapOfIndex = async (req: Request, res: Response) => {
  try {
    const indexName = req?.params?.indexName;
    if (!indexName) {
      throw new Error("Index name is required");
    }
    const result = await elasticClient.indices.getMapping({
      index: indexName,
    });

    sendResponse(res, 200, result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to get index details",
    });
  }
};

export const IndicesServices = {
  getRoot,
  createIndex,
  deleteIndex,
  getAllIndexDetails,
  getOneIndexDetails,
  updateIndex,
  getOneMapOfIndex,
  createIndexWithPutMapping,
  createIndexWithPutMappingWithAllDataTypes,
  checkOneIndexExist,
};

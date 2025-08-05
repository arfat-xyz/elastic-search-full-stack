import { Request, Response } from "express";
import { elasticClient } from "./connect";
import { sendResponse } from "./response-handler";

// Controllers
const getRoot = (_: Request, res: Response) => {
  res.send("Assalamualikum");
};

// crteate index on elastic search
export const createIndex = async (req: Request, res: Response) => {
  try {
    const result = await elasticClient.indices.create({
      index: req?.body?.indexName ?? "my-index-3",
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

// Update index settings
export const updateIndex = async (req: Request, res: Response) => {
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
export const deleteIndex = async (req: Request, res: Response) => {
  try {
    const result = await elasticClient.indices.delete({
      index: req?.body?.indexName ?? "my-index-3",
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
export const getAllIndexDetails = async (req: Request, res: Response) => {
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

export const AllServices = {
  getRoot,
  createIndex,
  deleteIndex,
  getAllIndexDetails,
  getOneIndexDetails,
  updateIndex,
};

import { Request, Response } from "express";
import { elasticClient } from "./connect";
import { sendResponse } from "./response-handler";
import { generateElasticsearchSamplesWithMessageAgePrice } from "./generateElasticsearchSamplesWithMessageAgePrice";
import { generateEmbeddingsUsingHuggingface } from "./generateEmbeddings";
import { v4 } from "uuid";

const createIndexForDenseVector = async (req: Request, res: Response) => {
  try {
    const indexName = req?.body?.indexName || "arfatur-rahman-knn";
    const dimensions = req?.body?.dimensions || 384;
    await elasticClient.indices.create({
      index: indexName,
      mappings: {
        properties: {
          embeddings: {
            type: "dense_vector", //
            dims: dimensions,
          },
        },
      },
    });

    const mappingResponse = await elasticClient.indices.getMapping({
      index: indexName,
    });

    sendResponse(res, 200, { mappingResponse });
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

// Define the types for the operations array
type BulkOperation =
  | { index: { _index: string; _id: string } }
  | {
      message: string;
      id: string;
      age: number;
      price: number;
      embeddings: number[];
      created_on: string;
    };

const bulkInsertDataIntoDb = async (req: Request, res: Response) => {
  try {
    const indexName: string = req?.body?.indexName || "arfatur-rahman-knn";
    const total: number = req?.body?.total || 60;
    const operations: BulkOperation[] = [];

    const data = generateElasticsearchSamplesWithMessageAgePrice(total);
    await Promise.all(
      data.map(async (doc) => {
        const embeddings = await generateEmbeddingsUsingHuggingface(
          JSON.stringify(doc)
        );

        operations.push(
          { index: { _index: indexName, _id: doc.id } },
          {
            message: doc.message,
            id: doc.id,
            price: doc.price,
            age: doc.age,
            embeddings,
            created_on: new Date().toISOString(),
          }
        );
      })
    );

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
        total: total,
        succeeded: total - failedItems.length,
        failed: failedItems.length,
        errors: failedItems,
      });
    }

    sendResponse(res, 200, {
      success: true,
      message: "Documents indexed successfully",
      count: total,
      index: indexName,
      result,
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
const insertDataIntoDb = async (req: Request, res: Response) => {
  try {
    const indexName: string = req?.body?.indexName || "arfatur-rahman-knn";
    const json = {
      message: req?.body?.message || "This message is from arfat",
      price: req?.body?.price || 9999,
      age: req?.body?.age || 9999,
    };

    const embeddings = await generateEmbeddingsUsingHuggingface(
      JSON.stringify(json)
    );
    const response = await elasticClient.create({
      index: indexName,
      id: v4(),
      document: {
        ...json,
        embeddings,
      },
    });
    sendResponse(res, 200, {
      success: true,
      message: "Documents indexed successfully",
      response,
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
const vectorSearch = async (req: Request, res: Response) => {
  try {
    const indexName: string = "arfatur-rahman-knn";
    const q = req.query.q || "";
    const embeddings = await generateEmbeddingsUsingHuggingface(
      JSON.stringify(q)
    );
    const response = await elasticClient.search({
      index: indexName,
      knn: {
        field: "embeddings",
        query_vector: embeddings, //
        k: 10, //
        num_candidates: 100, //
      },
      _source: ["message", "age"],
    });
    sendResponse(res, 200, {
      success: true,
      message: "Documents indexed successfully",
      query: q,
      response,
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

export const denseVectorEmbeddingHuggingFaceKnn = {
  createIndexForDenseVector,
  bulkInsertDataIntoDb,
  insertDataIntoDb,
  vectorSearch,
};

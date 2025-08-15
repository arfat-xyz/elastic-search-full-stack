import { Request, Response } from "express";
import { elasticClient } from "./connect";
import { sendResponse } from "./response-handler";

const getIngestInfo = async (_req: Request, res: Response) => {
  try {
    // const indexName = req?.body?.indexName || "arfatur-rahman-pipeline";
    const response = await elasticClient.nodes.info({
      node_id: "ingest",
      filter_path: "nodes.*.ingest.processors",
    });
    sendResponse(res, 200, { response });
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
const createAPipeline = async (req: Request, res: Response) => {
  try {
    const pipelineName = req?.body?.pipelineName || "my-pipeline";
    const response = await elasticClient.ingest.putPipeline({
      id: pipelineName,
      description: "My optional pipeline description",
      processors: [
        {
          set: {
            description: "My optional processor description",
            field: "my-keyword-field",
            value: "foo",
          },
        },
      ],
    });
    sendResponse(res, 200, { response });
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
const deleteAPipeline = async (req: Request, res: Response) => {
  try {
    const pipelineName = req?.params?.pipelineName;

    if (typeof pipelineName !== "string" || !pipelineName.trim()) {
      return res.status(400).json({
        success: false,
        error: "Pipeline name is required",
      });
    }

    // Check if the pipeline exists
    try {
      await elasticClient.ingest.getPipeline({ id: pipelineName });
    } catch (err: any) {
      if (err.meta?.statusCode === 404) {
        return res.status(404).json({
          success: false,
          error: `Pipeline ${pipelineName} does not exist`,
        });
      }
      throw err;
    }

    // Delete the pipeline
    const response = await elasticClient.ingest.deletePipeline({
      id: pipelineName,
    });

    sendResponse(
      res,
      200,
      response,
      `Pipeline ${pipelineName} deleted successfully`
    );
  } catch (error: any) {
    console.error("Error deleting pipeline:", error);
    res.status(500).json({
      success: false,
      error:
        error?.meta?.body?.error?.reason ||
        error.message ||
        "Failed to delete pipeline",
    });
  }
};
const getAPipeline = async (req: Request, res: Response) => {
  try {
    const pipelineName = req?.params?.pipelineName;

    if (typeof pipelineName !== "string" || !pipelineName.trim()) {
      return res.status(400).json({
        success: false,
        error: "Pipeline name is required",
      });
    }

    // Try to get the pipeline
    let pipeline;
    try {
      pipeline = await elasticClient.ingest.getPipeline({ id: pipelineName });
    } catch (err: any) {
      if (err.meta?.statusCode === 404) {
        return res.status(404).json({
          success: false,
          error: `Pipeline ${pipelineName} does not exist`,
        });
      }
      throw err;
    }
    sendResponse(
      res,
      200,
      pipeline,
      `Pipeline ${pipelineName} retrieved successfully`
    );
  } catch (error: any) {
    console.error("Error fetching pipeline:", error);
    res.status(500).json({
      success: false,
      error:
        error?.meta?.body?.error?.reason ||
        error.message ||
        "Failed to fetch pipeline",
    });
  }
};
export type IngestConvertType =
  | "integer"
  | "long"
  | "float"
  | "double"
  | "string"
  | "boolean"
  | "ip"
  | "date";

export const simulatePipeline = async (req: Request, res: Response) => {
  try {
    const response = await elasticClient.ingest.simulate({
      pipeline: {
        description: "Pipeline to demonstrate various ingest processors",
        processors: [
          { set: { field: "field2", value: "_value" } },
          {
            lowercase: {
              field: "name",
              on_failure: [
                { set: { field: "name", value: "This field is missing" } },
              ],
            },
          },
          {
            uppercase: {
              field: "designation",
              on_failure: [
                {
                  set: { field: "designation", value: "This field is missing" },
                },
              ],
            },
          },
          { convert: { field: "price", type: "float", ignore_missing: true } },
          {
            rename: {
              field: "old_name",
              target_field: "new_name",
              ignore_missing: true,
            },
          },
          { set: { field: "status", value: "active" } },
          { html_strip: { field: "description", ignore_missing: true } },
          { lowercase: { field: "username", ignore_missing: true } },
          { uppercase: { field: "category", ignore_missing: true } },
          { trim: { field: "title", ignore_missing: true } },
          { split: { field: "tags", separator: ",", ignore_missing: true } },
          { remove: { field: "temporary_field", ignore_missing: true } },
          { append: { field: "tags", value: ["new_tag"] } },
        ],
      },
      docs: [
        {
          _index: "test-index",
          _id: "1",
          _source: {
            price: "100.50",
            old_name: "old_value",
            description: "<p>This is a description with HTML.</p>",
            username: "UserNAME",
            category: "books",
            title: "   Example Title with Whitespace   ",
            tags: "tag1,tag2,tag3",
            temporary_field: "This field should be removed",
          },
        },
        {
          _index: "test-index",
          _id: "2",
          _source: {
            price: "59.99",
            old_name: "previous_value",
            description:
              "<p>Another <strong>HTML</strong> description with formatting.</p>",
            username: "john_doe",
            category: "electronics",
            title: "   Wireless Headphones   ",
            tags: "audio,gadgets,wireless",
            temporary_field: "Temporary text to remove",
          },
        },
        {
          _index: "test-index",
          _id: "3",
          _source: {
            price: "12.00",
            old_name: "legacy_name",
            description: "<p>Short description here.</p>",
            username: "Alice123",
            category: "stationery",
            title: "   Notebook - Lined Pages   ",
            tags: "writing,school,office",
            temporary_field: "Delete this field",
          },
        },
        {
          _index: "test-index",
          _id: "4",
          _source: {
            price: "250.75",
            old_name: "outdated_label",
            description:
              "<p>Detailed description with <em>emphasis</em> tags.</p>",
            username: "Chris89",
            category: "furniture",
            title: "   Wooden Office Chair   ",
            tags: "office,furniture,wood",
            temporary_field: "Should be removed in processing",
          },
        },
        {
          _index: "test-index",
          _id: "5",
          _source: {
            price: "5.99",
            old_name: "old_tag",
            description: "<p>Compact and portable.</p>",
            username: "shopper101",
            category: "accessories",
            title: "   Travel Mug   ",
            tags: "kitchen,travel,coffee",
            temporary_field: "Remove before saving",
          },
        },
      ],
    });

    sendResponse(
      res,
      200,
      response,
      `Pipeline simulated successfully for ${response.docs.length} docs`
    );
  } catch (error: any) {
    console.error("Error simulating pipeline:", error);
    res.status(500).json({
      success: false,
      error:
        error?.meta?.body?.error?.reason ||
        error.message ||
        "Failed to simulate pipeline",
    });
  }
};

export const IngestPipelineServices = {
  getIngestInfo,
  createAPipeline,
  deleteAPipeline,
  getAPipeline,
  simulatePipeline,
};

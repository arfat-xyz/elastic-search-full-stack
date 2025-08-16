import { Request, Response } from "express";
import { sendResponse } from "./response-handler";
import { InferenceClient } from "@huggingface/inference";
const textToEmbeddings = async (req: Request, res: Response) => {
  try {
    const text = req?.body?.text || "This is Arfatur Rahman";
    const hf = new InferenceClient(process.env.HF_API_KEY);
    const result = await hf.featureExtraction({
      model: "sentence-transformers/all-MiniLM-L6-v2",
      inputs: text,
    });
    sendResponse(
      res,
      200,
      { response: result },
      "Document inserted successfully"
    );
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

export const EmbeddingWithHugginFace = { textToEmbeddings };

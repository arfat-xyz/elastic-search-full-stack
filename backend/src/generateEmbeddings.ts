import { InferenceClient } from "@huggingface/inference";

export const generateEmbeddingsUsingHuggingface = async (text: string) => {
  const hf = new InferenceClient(process.env.HF_API_KEY);
  const result = await hf.featureExtraction({
    model: "sentence-transformers/all-MiniLM-L6-v2",
    inputs: text,
  });
  return result as number[];
};

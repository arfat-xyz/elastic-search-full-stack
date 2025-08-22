import express, { Request, Response, Application, NextFunction } from "express";
import dotenv from "dotenv";
import cors from "cors";
import { checkElasticConnection } from "./connect";
import { IndicesServices } from "./indices-services";
import { DocumentsServices } from "./documents-services";
import { DenseVectorServices } from "./dense-vector";
import { EmbeddingWithHugginFace } from "./embedding-with-hugging-face";
import { denseVectorEmbeddingHuggingFaceKnn } from "./dense-vector-embedding-hugging-face-knn";
import { PaginationServices } from "./pagination";
import { IngestPipelineServices } from "./ingest-pipeline";
import { DeepFiltersServices } from "./deep-filter";
import { SearchServices } from "./search";
import { PuppeteerServices } from "./scrape";

// Configuration
dotenv.config();
const PORT = process.env.PORT || 4000;

// Express App Setup
const app: Application = express();
app.use(express.json());
app.use(cors());

// Error handling interface
interface CustomError extends Error {
  status?: number;
  code?: string;
  details?: any;
}

app.get("/", IndicesServices.getRoot);

// Index-related routes
app.get("/index", IndicesServices.getAllIndexDetails); // Get all indices
app.get("/index/:indexName", IndicesServices.getOneIndexDetails); // Get one index
app.get("/index/get-mapping/:indexName", IndicesServices.getOneMapOfIndex); // Get mapping of an index
app.get("/check-index-exists/:indexName", IndicesServices.checkOneIndexExist); // Check if index exists

app.post("/index", IndicesServices.createIndex); // Create new index
app.post("/index/put-mapping", IndicesServices.createIndexWithPutMapping); // Put custom mapping
app.post(
  "/index/put-mapping-with-all-data-types",
  IndicesServices.createIndexWithPutMappingWithAllDataTypes
); // Optional: Advanced mapping route

app.put("/index/:indexName", IndicesServices.updateIndex); // Update index settings
app.delete("/index", IndicesServices.deleteIndex); // Delete index

// Document-related routes
app.get("/documents/:indexName", DocumentsServices.getAllDocsUsingSearch); // Get documents (optionally with title search)
app.get(
  "/documents-query-search/:indexName",
  DocumentsServices.getDocsUsingSearchUsingQuery
); // Get documents (optionally with title search)
app.get(
  "/documents-query-search-for-aggregation/:indexName",
  DocumentsServices.getDocsUsingSearchUsingQueryAggregate
); // Get documents (optionally with title search)
app.get(
  "/documents-query-search-for-compound/:indexName",
  DocumentsServices.getDocsUsingSearchUsingQueryCompound
); // Get documents (optionally with title search)
app.get("/documents-by-id/:indexName", DocumentsServices.getADocUsingId); // Get one document by ID
app.get("/documents-total-count/:indexName", DocumentsServices.getAllDocsCount); // Count documents
app.get(
  "/documents-check-a-doc-exists/:indexName",
  DocumentsServices.checkADocumentExist
); // Check if document exists

app.post("/documents", DocumentsServices.createDocument); // Create single document
app.post("/documents/bulk", DocumentsServices.createBulkDocuments); // Bulk create documents
app.post("/documents/bulk-cudi", DocumentsServices.handleBulkOperations); // Bulk create documents

app.put("/documents", DocumentsServices.updateADocument); // Update (or insert) a document
app.delete("/documents/:indexName", DocumentsServices.deleteADocUsingId); // Delete a document by ID

// Dense vector
app.post(
  "/dense-vector/create-index",
  DenseVectorServices.createIndexForDenseVector
);
app.post(
  "/dense-vector/insert-into-dense-vector",
  DenseVectorServices.insertIntoDenseVector
);

// hudding face
app.post(
  "/embedding-with-hugging-face/text-to-embeddings",
  EmbeddingWithHugginFace.textToEmbeddings
);

// knn
app.post(
  "/dense-vector-embedding-hugging-face-knn/create-index",
  denseVectorEmbeddingHuggingFaceKnn.createIndexForDenseVector
);
app.post(
  "/dense-vector-embedding-hugging-face-knn/bulk-insert",
  denseVectorEmbeddingHuggingFaceKnn.bulkInsertDataIntoDb
);
app.post(
  "/dense-vector-embedding-hugging-face-knn/insert",
  denseVectorEmbeddingHuggingFaceKnn.insertDataIntoDb
);
app.get(
  "/dense-vector-embedding-hugging-face-knn/vector-search",
  denseVectorEmbeddingHuggingFaceKnn.vectorSearch
);

// pagination
app.post("/pagination", PaginationServices.createIndexForProduct);
app.post("/pagination/insert-builk", PaginationServices.bulkInsertDataIntoDb);
app.get("/pagination/from-size", PaginationServices.getProductUsingFrom);
app.get(
  "/pagination/search-after",
  PaginationServices.getProductUsingSearchAfter
);
app.get("/pagination/scroll", PaginationServices.getProductUsingSearchScroll);
app.get(
  "/pagination/point-in-time",
  PaginationServices.getProductUsingSearchAfterWithPIT
);

// ingest pipeline
app.get("/ingest-pipeline", IngestPipelineServices.getIngestInfo);
app.post("/ingest-pipeline", IngestPipelineServices.createAPipeline);
app.get("/ingest-pipeline/simulate", IngestPipelineServices.simulatePipeline);
app.get("/ingest-pipeline/:pipelineName", IngestPipelineServices.getAPipeline);
app.delete(
  "/ingest-pipeline/:pipelineName",
  IngestPipelineServices.deleteAPipeline
);

// Deep filters
app.post("/deep-filter/bulk", DeepFiltersServices.bulkInsertDataIntoDb);
app.get("/deep-filter/simple-filter", DeepFiltersServices.simpleFilter);
app.get(
  "/deep-filter/multiple-filters",
  DeepFiltersServices.applyMultipleFilters
);
app.get(
  "/deep-filter/filters-aggr-post-filters",
  DeepFiltersServices.filtersAggrPostFilterc
);

// search
app.get("/search/search-using-from", SearchServices.searchUsingFrom);
app.get(
  "/search/search-with-yearly-aggregation",
  SearchServices.searchWithYearlyAggregation
);
app.get("/search/search-with-enhanced-ux", SearchServices.searchWithEnhancedUX);
app.get(
  "/search/search-with-dense-vector",
  SearchServices.denseVectorSearchWithEnhancedUX
);
app.post("/search/bulk-sementic-insert", SearchServices.bulkInsertDataIntoDb);

/// scrape using pupperteer
app.get(`/puppeteer/get-image`, PuppeteerServices.searchEcommerceSites);

// Elasticsearch Error Handler
const handleElasticsearchError = (error: any): CustomError => {
  const customError: CustomError = new Error(
    error.message || "Elasticsearch error"
  );
  customError.status = 500;

  if (error.meta) {
    customError.status = error.meta.statusCode || 500;
    customError.code = error.name;
    customError.details = error.meta.body?.error;
  }

  return customError;
};

// General Error Handling Middleware
app.use((error: CustomError, req: Request, res: Response) => {
  let statusCode = error.status || 500;
  let message = error.message || "Internal Server Error";
  let details = error.details || null;

  // Handle specific error types
  if (error.name === "ValidationError") {
    statusCode = 400;
    message = "Validation Error";
  } else if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid ID format";
  } else if (error.code === "ECONNREFUSED") {
    statusCode = 503;
    message = "Service Unavailable";
  }

  // Log error for debugging
  console.error(`Error: ${message}`, {
    status: statusCode,
    stack: error.stack,
    details: error.details,
    path: req.path,
    method: req.method,
  });

  res.status(statusCode).json({
    error: {
      message,
      code: error.code || "SERVER_ERROR",
      details,
    },
  });
});

// Server Initialization
const startServer = async (): Promise<void> => {
  try {
    // Verify Elasticsearch connection
    const isElasticConnected = await checkElasticConnection();

    if (!isElasticConnected) {
      throw new Error("Failed to connect to Elasticsearch");
    }

    app.listen(PORT, () => {
      console.log(`Server is running on port: ${PORT}`);
    });
  } catch (error: any) {
    const handledError = error.meta ? handleElasticsearchError(error) : error;
    console.error(`Failed to start server: ${handledError.message}`, {
      stack: handledError.stack,
      details: handledError.details,
    });
    process.exit(1); // Exit with failure code
  }
};

// Handle uncaught exceptions
process.on("uncaughtException", (error: Error) => {
  console.error("Uncaught Exception:", error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason: any, promise: Promise<any>) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
  process.exit(1);
});

startServer();

import express, { Request, Response, Application, NextFunction } from "express";
import dotenv from "dotenv";
import cors from "cors";
import { checkElasticConnection } from "./connect";
import { IndicesServices } from "./indices-services";
import { DocumentsServices } from "./documents-services";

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

// Indices/index Routes
app.get("/index", IndicesServices.getAllIndexDetails);
app.delete("/index", IndicesServices.deleteIndex);
app.post("/index", IndicesServices.createIndex);
app.post("/index/put-mapping", IndicesServices.createIndexWithPutMapping);
app.post(
  "/index/put-mapping-with-all-data-types",
  IndicesServices.createIndexWithPutMappingWithAllDataTypes
);
app.put("/index/:indexName", IndicesServices.updateIndex);
app.get("/index/:indexName", IndicesServices.getOneIndexDetails);
app.get("/index/get-mapping/:indexName", IndicesServices.getOneMapOfIndex);

// all about documents
app.post("/documents", DocumentsServices.createDocument);
app.post("/documents/bulk", DocumentsServices.createBulkDocuments);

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
app.use(
  (error: CustomError, req: Request, res: Response, next: NextFunction) => {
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
  }
);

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

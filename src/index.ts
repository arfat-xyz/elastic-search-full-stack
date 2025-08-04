import express, { Request, Response, Application } from "express";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import cors from "cors";
import { elasticClient, checkElasticConnection } from "./connect";

// Configuration
dotenv.config();
const PORT = process.env.PORT || 4000;

// Express App Setup
const app: Application = express();
app.use(bodyParser.json());
app.use(cors());

// Controllers
const getRoot = (req: Request, res: Response) => {
  res.send("Assalamualikum");
};

// Routes
app.get("/", getRoot);
app.use((err: Error, req: Request, res: Response) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong" });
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
  } catch (error) {
    console.error(`Failed to start server: ${error}`);
    process.exit(1); // Exit with failure code
  }
};

startServer();

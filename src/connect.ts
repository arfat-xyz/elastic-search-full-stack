// elasticsearch.ts
import { Client, ClientOptions } from "@elastic/elasticsearch";

// Configuration interface for type safety
interface ElasticConfig {
  node: string;
  username: string;
  password: string;
}

// Default configuration with environment variable fallbacks
const defaultConfig: ElasticConfig = {
  node: process.env.ELASTIC_NODE || "https://localhost:9200",
  username: process.env.ELASTIC_USERNAME || "elastic",
  password: process.env.ELASTIC_PASSWORD || "elastic",
};

// Initialize Elasticsearch client
export const elasticClient = new Client({
  node: defaultConfig.node,
  auth: {
    username: defaultConfig.username,
    password: defaultConfig.password,
  },
  tls: {
    rejectUnauthorized: false,
  },
} as ClientOptions);

// Function to verify Elasticsearch connection
export const checkElasticConnection = async (): Promise<boolean> => {
  try {
    await elasticClient.ping();
    console.log("Elasticsearch connected successfully");
    return true;
  } catch (error) {
    console.error("Elasticsearch connection failed:", error);
    return false;
  }
};

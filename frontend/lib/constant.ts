import {
  Database,
  FileText,
  Filter,
  GitBranch,
  Layers,
  Search,
  Settings,
  Zap,
} from "lucide-react";
import { ApiEndpoint } from "./types";

export const itemPerPage = [
  5, 10, 15, 20, 30, 50, 70, 100, 200, 300, 500, 1000, 10000,
];

export const API_ENDPOINTS: ApiEndpoint[] = [
  // Index Services
  {
    method: "GET",
    path: "/",
    description: "Get root information",
    summary: "Returns basic server information and health status",
    inputs: "No inputs required",
    category: "Index Services",
  },
  {
    method: "GET",
    path: "/index",
    description:
      "Retrieves detailed information for all indices in the Elasticsearch cluster. Uses a wildcard (*) to fetch every index, including system and user-created indices. The response includes settings, mappings, and metadata for each index. This endpoint does not require any inputs from path, query, or body parameters. On success, it returns a JSON object keyed by index name. On failure, it responds with HTTP 500 and an error message.",
    summary:
      "Retrieves a list of all Elasticsearch indices with their settings and mappings",
    inputs: "No inputs required",
    category: "Index Services",
  },
  {
    method: "GET",
    path: "/index/:indexName",
    description:
      "Retrieves detailed information about a specific Elasticsearch index. The index name must be provided as a path parameter. The response includes the index’s settings, mappings, and metadata. If the index name is missing, the request fails with an error. On success, returns a JSON object keyed by the index name. On failure, responds with HTTP 500 and an error message indicating the issue.",
    summary: "Fetches detailed information about a specific index",
    inputs:
      "Path parameter: indexName (string) - The name of the index to retrieve",
    category: "Index Services",
    params: ["indexName"],
  },
  {
    method: "GET",
    path: "/index/get-mapping/:indexName",
    description:
      "Retrieves the field mappings of a specific Elasticsearch index. The index name must be provided as a path parameter. The response includes field names, data types, and analyzers as defined in the index mapping. If the index name is missing, the request fails with an error. On success, returns a JSON object showing the mapping structure of the index. On failure, responds with HTTP 500 and an error message.",
    summary: "Returns field mappings and data types of a specific index",
    inputs: "Path parameter: indexName (string) - Name of the index",
    category: "Index Services",
    params: ["indexName"],
  },
  {
    method: "GET",
    path: "/check-index-exists/:indexName",
    description: "Check if index exists",
    summary: "Verifies whether an index exists in the Elasticsearch cluster",
    inputs: "Path parameter: indexName (string) - Name of the index to check",
    category: "Index Services",
    params: ["indexName"],
  },
  {
    method: "POST",
    path: "/index",
    description: "Create new index",
    summary:
      "Creates a new Elasticsearch index with custom settings and mappings",
    inputs:
      "Request body: JSON object with index name, settings, and mappings configuration",
    category: "Index Services",
    body: true,
  },
  {
    method: "POST",
    path: "/index/put-mapping",
    description: "Put custom mapping",
    summary: "Adds or updates field mappings for an existing index",
    inputs: "Request body: JSON object with index name and mapping definitions",
    category: "Index Services",
    body: true,
  },
  {
    method: "POST",
    path: "/index/put-mapping-with-all-data-types",
    description: "Advanced mapping route",
    summary:
      "Creates comprehensive mappings with all supported Elasticsearch data types",
    inputs:
      "Request body: JSON object with index name and complete mapping schema",
    category: "Index Services",
    body: true,
  },
  {
    method: "PUT",
    path: "/index/:indexName",
    description: "Update index settings",
    summary:
      "Modifies settings for an existing index such as replicas, refresh interval, etc.",
    inputs:
      "Path parameter: indexName (string), Request body: JSON object with updated settings",
    category: "Index Services",
    params: ["indexName"],
    body: true,
  },
  {
    method: "DELETE",
    path: "/index",
    description: "Delete index",
    summary: "Permanently removes an index and all its data from the cluster",
    inputs: "Request body: JSON object with index name to delete",
    category: "Index Services",
    body: true,
  },

  // Document Services
  {
    method: "GET",
    path: "/documents/:indexName",
    description: "Get documents using search",
    summary:
      "Retrieves documents from an index using basic search functionality",
    inputs:
      "Path parameter: indexName (string), Query parameters: search terms, size, from",
    category: "Document Services",
    params: ["indexName"],
  },
  {
    method: "GET",
    path: "/documents-query-search/:indexName",
    description: "Get documents using query",
    summary: "Performs advanced document search using Elasticsearch Query DSL",
    inputs:
      "Path parameter: indexName (string), Query parameters: query object, filters, sorting",
    category: "Document Services",
    params: ["indexName"],
  },
  {
    method: "GET",
    path: "/documents-query-search-for-aggregation/:indexName",
    description: "Get documents with aggregation",
    summary:
      "Searches documents and returns aggregated results like counts, averages, and buckets",
    inputs:
      "Path parameter: indexName (string), Query parameters: aggregation configuration",
    category: "Document Services",
    params: ["indexName"],
  },
  {
    method: "GET",
    path: "/documents-query-search-for-compound/:indexName",
    description: "Get documents with compound query",
    summary:
      "Executes complex searches using compound queries (bool, must, should, filter)",
    inputs:
      "Path parameter: indexName (string), Query parameters: compound query structure",
    category: "Document Services",
    params: ["indexName"],
  },
  {
    method: "GET",
    path: "/documents-by-id/:indexName",
    description: "Get document by ID",
    summary: "Retrieves a specific document using its unique identifier",
    inputs:
      "Path parameter: indexName (string), Query parameter: id (string) - Document ID",
    category: "Document Services",
    params: ["indexName"],
  },
  {
    method: "GET",
    path: "/documents-total-count/:indexName",
    description: "Count documents",
    summary: "Returns the total number of documents in an index",
    inputs:
      "Path parameter: indexName (string), Optional query parameters: filters",
    category: "Document Services",
    params: ["indexName"],
  },
  {
    method: "GET",
    path: "/documents-check-a-doc-exists/:indexName",
    description: "Check if document exists",
    summary:
      "Verifies whether a document with a specific ID exists in the index",
    inputs:
      "Path parameter: indexName (string), Query parameter: id (string) - Document ID",
    category: "Document Services",
    params: ["indexName"],
  },
  {
    method: "POST",
    path: "/documents",
    description: "Create single document",
    summary: "Adds a new document to an index with auto-generated or custom ID",
    inputs:
      "Request body: JSON object with index name, document data, and optional ID",
    category: "Document Services",
    body: true,
  },
  {
    method: "POST",
    path: "/documents/bulk",
    description: "Bulk create documents",
    summary: "Efficiently inserts multiple documents in a single request",
    inputs:
      "Request body: JSON array with index name and multiple document objects",
    category: "Document Services",
    body: true,
  },
  {
    method: "POST",
    path: "/documents/bulk-cudi",
    description: "Bulk operations",
    summary:
      "Performs mixed bulk operations: create, update, delete, and index documents",
    inputs:
      "Request body: JSON array with operation type and document data for each action",
    category: "Document Services",
    body: true,
  },
  {
    method: "PUT",
    path: "/documents",
    description: "Update document",
    summary: "Modifies an existing document or creates it if it doesn't exist",
    inputs:
      "Request body: JSON object with index name, document ID, and updated data",
    category: "Document Services",
    body: true,
  },
  {
    method: "DELETE",
    path: "/documents/:indexName",
    description: "Delete document by ID",
    summary: "Removes a specific document from the index using its ID",
    inputs:
      "Path parameter: indexName (string), Query parameter: id (string) - Document ID",
    category: "Document Services",
    params: ["indexName"],
  },

  // Dense Vector Services
  {
    method: "POST",
    path: "/dense-vector/create-index",
    description: "Create index for dense vector",
    summary:
      "Sets up an index optimized for storing and searching dense vector embeddings",
    inputs:
      "Request body: JSON object with index name, vector dimensions, and similarity metric",
    category: "Dense Vector Services",
    body: true,
  },
  {
    method: "POST",
    path: "/dense-vector/insert-into-dense-vector",
    description: "Insert into dense vector",
    summary: "Adds documents with dense vector embeddings to the vector index",
    inputs:
      "Request body: JSON object with index name, document data, and vector embeddings array",
    category: "Dense Vector Services",
    body: true,
  },

  // Embedding Services
  {
    method: "POST",
    path: "/embedding-with-hugging-face/text-to-embeddings",
    description: "Convert text to embeddings",
    summary:
      "Transforms text into numerical vector embeddings using Hugging Face models",
    inputs:
      "Request body: JSON object with text content and model configuration",
    category: "Embedding Services",
    body: true,
  },

  // KNN Services
  {
    method: "POST",
    path: "/dense-vector-embedding-hugging-face-knn/create-index",
    description: "Create KNN index",
    summary:
      "Creates an index optimized for k-nearest neighbor vector similarity search",
    inputs:
      "Request body: JSON object with index name, vector dimensions, and KNN configuration",
    category: "KNN Services",
    body: true,
  },
  {
    method: "POST",
    path: "/dense-vector-embedding-hugging-face-knn/bulk-insert",
    description: "Bulk insert KNN data",
    summary:
      "Efficiently adds multiple documents with embeddings for KNN search",
    inputs:
      "Request body: JSON array with documents containing text and vector embeddings",
    category: "KNN Services",
    body: true,
  },
  {
    method: "POST",
    path: "/dense-vector-embedding-hugging-face-knn/insert",
    description: "Insert KNN data",
    summary: "Adds a single document with embeddings to the KNN search index",
    inputs:
      "Request body: JSON object with document data and vector embeddings",
    category: "KNN Services",
    body: true,
  },
  {
    method: "GET",
    path: "/dense-vector-embedding-hugging-face-knn/vector-search",
    description: "Vector search",
    summary:
      "Finds similar documents using vector similarity and KNN algorithm",
    inputs:
      "Query parameters: query vector, k (number of neighbors), similarity threshold",
    category: "KNN Services",
  },

  // Pagination Services
  {
    method: "POST",
    path: "/pagination",
    description: "Create index for product",
    summary:
      "Sets up a product index with sample data for testing pagination strategies",
    inputs:
      "Request body: JSON object with index configuration and sample product data",
    category: "Pagination Services",
    body: true,
  },
  {
    method: "POST",
    path: "/pagination/insert-builk",
    description: "Bulk insert data",
    summary: "Adds large amounts of product data for pagination testing",
    inputs: "Request body: JSON array with multiple product documents",
    category: "Pagination Services",
    body: true,
  },
  {
    method: "GET",
    path: "/pagination/from-size",
    description: "Get products using from/size",
    summary:
      "Retrieves paginated results using traditional from/size pagination",
    inputs:
      "Query parameters: from (offset), size (page size), optional filters",
    category: "Pagination Services",
  },
  {
    method: "GET",
    path: "/pagination/search-after",
    description: "Get products using search after",
    summary:
      "Implements efficient pagination using search_after for large datasets",
    inputs: "Query parameters: search_after values, size, sort fields",
    category: "Pagination Services",
  },
  {
    method: "GET",
    path: "/pagination/scroll",
    description: "Get products using scroll",
    summary: "Uses scroll API for iterating through large result sets",
    inputs: "Query parameters: scroll_id, scroll timeout duration",
    category: "Pagination Services",
  },
  {
    method: "GET",
    path: "/pagination/point-in-time",
    description: "Get products using PIT",
    summary:
      "Leverages Point-in-Time API for consistent pagination across time",
    inputs: "Query parameters: pit_id, search_after, size, keep_alive duration",
    category: "Pagination Services",
  },

  // Ingest Pipeline Services
  {
    method: "GET",
    path: "/ingest-pipeline",
    description: "Get ingest info",
    summary:
      "Returns information about available ingest pipelines and processors",
    inputs: "No inputs required",
    category: "Ingest Pipeline Services",
  },
  {
    method: "POST",
    path: "/ingest-pipeline",
    description: "Create pipeline",
    summary:
      "Creates a new ingest pipeline with custom processors for data transformation",
    inputs:
      "Request body: JSON object with pipeline name, description, and processor configuration",
    category: "Ingest Pipeline Services",
    body: true,
  },
  {
    method: "GET",
    path: "/ingest-pipeline/simulate",
    description: "Simulate pipeline",
    summary: "Tests pipeline processing without actually indexing documents",
    inputs: "Query parameters: pipeline name, sample document data for testing",
    category: "Ingest Pipeline Services",
  },
  {
    method: "GET",
    path: "/ingest-pipeline/:pipelineName",
    description: "Get pipeline",
    summary:
      "Retrieves configuration and details of a specific ingest pipeline",
    inputs: "Path parameter: pipelineName (string) - Name of the pipeline",
    category: "Ingest Pipeline Services",
    params: ["pipelineName"],
  },
  {
    method: "DELETE",
    path: "/ingest-pipeline/:pipelineName",
    description: "Delete pipeline",
    summary: "Removes an ingest pipeline from the cluster",
    inputs:
      "Path parameter: pipelineName (string) - Name of the pipeline to delete",
    category: "Ingest Pipeline Services",
    params: ["pipelineName"],
  },

  // Deep Filter Services
  {
    method: "POST",
    path: "/deep-filter/bulk",
    description: "Bulk insert filter data",
    summary:
      "Adds sample data optimized for testing complex filtering and aggregation queries",
    inputs:
      "Request body: JSON array with documents containing various filterable fields",
    category: "Deep Filter Services",
    body: true,
  },
  {
    method: "GET",
    path: "/deep-filter/simple-filter",
    description: "Apply simple filter",
    summary:
      "Demonstrates basic filtering using term, range, and match queries",
    inputs: "Query parameters: filter field, filter value, operator type",
    category: "Deep Filter Services",
  },
  {
    method: "GET",
    path: "/deep-filter/multiple-filters",
    description: "Apply multiple filters",
    summary: "Combines multiple filters using boolean logic (AND, OR, NOT)",
    inputs:
      "Query parameters: multiple filter objects with fields, values, and operators",
    category: "Deep Filter Services",
  },
  {
    method: "GET",
    path: "/deep-filter/filters-aggr-post-filters",
    description: "Filters with aggregation",
    summary:
      "Advanced filtering with aggregations and post-filters for complex analytics",
    inputs: "Query parameters: pre-filters, aggregation config, post-filters",
    category: "Deep Filter Services",
  },
  {
    method: "GET",
    path: "/search/bulk-sementic-insert",
    description: "Filters with aggregation",
    summary:
      "Advanced filtering with aggregations and post-filters for complex analytics",
    inputs: "Query parameters: pre-filters, aggregation config, post-filters",
    category: "Deep Filter Services",
  },

  {
    method: "POST",
    path: "/search/bulk-sementic-insert",
    description: "Bulk semantic document insertion with embedding generation",
    summary:
      "Generates HuggingFace embeddings for product data and inserts documents in bulk into Elasticsearch",
    inputs:
      "Body parameters: indexName (string, optional), total (number, optional)",
    category: "Search",
    body: true,
  },
];

export const CATEGORY_ICONS = {
  "Index Services": Database,
  "Document Services": FileText,
  "Dense Vector Services": Zap,
  "Embedding Services": GitBranch,
  "KNN Services": Layers,
  "Pagination Services": Settings,
  "Ingest Pipeline Services": GitBranch,
  "Deep Filter Services": Filter,
  Search: Search,
};

export const METHOD_COLORS = {
  GET: "bg-green-100 text-green-800 border-green-200",
  POST: "bg-blue-100 text-blue-800 border-blue-200",
  PUT: "bg-yellow-100 text-yellow-800 border-yellow-200",
  DELETE: "bg-red-100 text-red-800 border-red-200",
};

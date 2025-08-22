# Elasticsearch API Documentation

## Overview

This API provides comprehensive Elasticsearch operations including document management, search capabilities, vector embeddings, and e-commerce scraping functionality.

## Base URL

```
http://localhost:4000
```

## Authentication

All endpoints require Elasticsearch authentication configured via environment variables:

- `ELASTIC_NODE`: Elasticsearch node URL
- `ELASTIC_USERNAME`: Elasticsearch username
- `ELASTIC_PASSWORD`: Elasticsearch password

## Response Format

All endpoints return JSON responses with the following structure:

```json
{
  "success": boolean,
  "data": any,
  "message": string,
  "error": any
}
```

## Routes Documentation

### 1. Index Management

#### GET `/index`

**Description**: Get details of all indices  
**Response**: Returns information about all Elasticsearch indices

#### GET `/index/:indexName`

**Description**: Get details of a specific index  
**Params**:

- `indexName` (string): Name of the index to retrieve

#### GET `/index/get-mapping/:indexName`

**Description**: Get mapping of a specific index  
**Params**:

- `indexName` (string): Name of the index

#### GET `/check-index-exists/:indexName`

**Description**: Check if an index exists  
**Params**:

- `indexName` (string): Name of the index to check

#### POST `/index`

**Description**: Create a new index  
**Body**:

```json
{
  "indexName": "string" (optional, defaults to "arfat")
}
```

#### POST `/index/put-mapping`

**Description**: Create index with custom mapping  
**Body**:

```json
{
  "indexName": "string",
  "properties": {
    "field1": { "type": "text" },
    "field2": { "type": "keyword" }
  }
}
```

#### POST `/index/put-mapping-with-all-data-types`

**Description**: Create index with comprehensive data type mapping  
**Body**:

```json
{
  "indexName": "string",
  "properties": {
    // Various field definitions with different data types
  }
}
```

#### PUT `/index/:indexName`

**Description**: Update index settings  
**Params**:

- `indexName` (string): Name of the index to update  
  **Body**:

```json
{
  "settings": {
    "number_of_replicas": 3
  }
}
```

#### DELETE `/index`

**Description**: Delete an index  
**Body**:

```json
{
  "indexName": "string" (optional, defaults to "arfat")
}
```

### 2. Document Management

#### GET `/documents/:indexName`

**Description**: Get documents from an index (optionally filtered by title)  
**Params**:

- `indexName` (string): Name of the index  
  **Query**:
- `title` (string, optional): Filter documents by title

#### GET `/documents-query-search/:indexName`

**Description**: Search documents with various query types  
**Params**:

- `indexName` (string): Name of the index  
  **Query Parameters**:
- Supports match, range, term, and compound queries

#### GET `/documents-query-search-for-aggregation/:indexName`

**Description**: Search documents with metric aggregations  
**Params**:

- `indexName` (string): Name of the index  
  **Response**: Includes average age aggregation

#### GET `/documents-query-search-for-compound/:indexName`

**Description**: Search documents with compound queries and aggregations  
**Params**:

- `indexName` (string): Name of the index  
  **Query**:
- Searches for "arfat" in message field with average age aggregation

#### GET `/documents-by-id/:indexName`

**Description**: Get a document by ID  
**Params**:

- `indexName` (string): Name of the index  
  **Query**:
- `id` (string, optional): Document ID (defaults to "item_5")

#### GET `/documents-total-count/:indexName`

**Description**: Get total document count in an index  
**Params**:

- `indexName` (string): Name of the index

#### GET `/documents-check-a-doc-exists/:indexName`

**Description**: Check if a document exists  
**Params**:

- `indexName` (string): Name of the index  
  **Query**:
- `id` (string, optional): Document ID (defaults to "item_5")

#### POST `/documents`

**Description**: Create a single document  
**Body**:

```json
{
  "indexName": "string" (optional, defaults to "arfat"),
  "id": "string" (required),
  "title": "string" (required),
  "text": "string" (required)
}
```

#### POST `/documents/bulk`

**Description**: Bulk create documents  
**Body**:

```json
{
  "indexName": "string" (optional, defaults to "arfat"),
  "documents": [
    {
      "id": "string",
      "message": "string",
      "price": number,
      "age": number
    }
  ]
}
```

#### POST `/documents/bulk-cudi`

**Description**: Perform bulk operations (index, create, update, delete)  
**Body**:

```json
{
  "indexName": "string" (optional, defaults to "arfat"),
  "documents": [
    {
      "operation": "index|create|update|delete",
      "id": "string" (required for all except create),
      // Other document fields for index/create/update
    }
  ]
}
```

#### PUT `/documents`

**Description**: Update (or create) a document  
**Body**:

```json
{
  "indexName": "string" (optional, defaults to "arfat"),
  "id": "string" (required),
  // Fields to update
}
```

#### DELETE `/documents/:indexName`

**Description**: Delete a document by ID  
**Params**:

- `indexName` (string): Name of the index  
  **Body**:

```json
{
  "id": "string" (required)
}
```

### 3. Dense Vector Operations

#### POST `/dense-vector/create-index`

**Description**: Create index for dense vectors  
**Body**:

```json
{
  "indexName": "string" (optional, defaults to "arfatur-rahman-dense-vector")
}
```

#### POST `/dense-vector/insert-into-dense-vector`

**Description**: Insert data into dense vector index  
**Body**:

```json
{
  "indexName": "string" (optional, defaults to "arfatur-rahman-dense-vector"),
  "id": "string" (required),
  "my_vector": [number, number, number, number, number],
  "name": "string"
}
```

### 4. Hugging Face Embeddings

#### POST `/embedding-with-hugging-face/text-to-embeddings`

**Description**: Generate text embeddings using Hugging Face  
**Body**:

```json
{
  "text": "string" (optional, defaults to "This is Arfatur Rahman")
}
```

### 5. Dense Vector with Hugging Face KNN

#### POST `/dense-vector-embedding-hugging-face-knn/create-index`

**Description**: Create index for KNN search with embeddings  
**Body**:

```json
{
  "indexName": "string" (optional, defaults to "arfatur-rahman-knn"),
  "dimensions": number (optional, defaults to 384)
}
```

#### POST `/dense-vector-embedding-hugging-face-knn/bulk-insert`

**Description**: Bulk insert data with embeddings for KNN search  
**Body**:

```json
{
  "indexName": "string" (optional, defaults to "arfatur-rahman-knn"),
  "total": number (optional, defaults to 60)
}
```

#### POST `/dense-vector-embedding-hugging-face-knn/insert`

**Description**: Insert single document with embeddings  
**Body**:

```json
{
  "indexName": "string" (optional, defaults to "arfatur-rahman-knn"),
  "message": "string",
  "price": number,
  "age": number
}
```

#### GET `/dense-vector-embedding-hugging-face-knn/vector-search`

**Description**: Perform vector similarity search  
**Query**:

- `q` (string): Query text for vector search

### 6. Pagination

#### POST `/pagination`

**Description**: Create index for products with pagination support  
**Body**:

```json
{
  "indexName": "string" (optional, defaults to "arfatur-rahman-products")
}
```

#### POST `/pagination/insert-builk`

**Description**: Bulk insert product data  
**Body**:

```json
{
  "indexName": "string" (optional, defaults to "arfatur-rahman-products"),
  "total": number (optional, defaults to 60)
}
```

#### GET `/pagination/from-size`

**Description**: Paginate using from/size approach  
**Query**:

- `indexName` (string): Index name
- `from` (number): Starting offset
- `size` (number): Number of results per page

#### GET `/pagination/search-after`

**Description**: Paginate using search_after for deep pagination  
**Query**:

- `indexName` (string): Index name
- `search_after` (string): Cursor for pagination
- `size` (number): Number of results per page

#### GET `/pagination/scroll`

**Description**: Paginate using scroll API  
**Query**:

- `indexName` (string): Index name
- `scrollId` (string): Scroll ID for continuing pagination
- `size` (number): Number of results per page

#### GET `/pagination/point-in-time`

**Description**: Paginate using Point-in-Time (PIT) API  
**Query**:

- `indexName` (string): Index name
- `pitId` (string): Point-in-Time ID
- `search_after` (string): Cursor for pagination
- `size` (number): Number of results per page

### 7. Ingest Pipeline

#### GET `/ingest-pipeline`

**Description**: Get ingest node information

#### POST `/ingest-pipeline`

**Description**: Create an ingest pipeline  
**Body**:

```json
{
  "pipelineName": "string" (optional, defaults to "my-pipeline")
}
```

#### GET `/ingest-pipeline/:pipelineName`

**Description**: Get a specific pipeline  
**Params**:

- `pipelineName` (string): Name of the pipeline

#### DELETE `/ingest-pipeline/:pipelineName`

**Description**: Delete a pipeline  
**Params**:

- `pipelineName` (string): Name of the pipeline to delete

#### GET `/ingest-pipeline/simulate`

**Description**: Simulate pipeline processing  
**Response**: Returns processed documents with various transformations

### 8. Deep Filters

#### POST `/deep-filter/bulk`

**Description**: Bulk insert clothing products  
**Body**:

```json
{
  "indexName": "string" (optional, defaults to "arfatur-rahman-cloths"),
  "total": number (optional, defaults to 60)
}
```

#### GET `/deep-filter/simple-filter`

**Description**: Filter products by brand "Adidas"  
**Query**:

- `indexName` (string): Index name
- `total` (number): Number of results

#### GET `/deep-filter/multiple-filters`

**Description**: Filter products by brand "Adidas" and color "grey"  
**Query**:

- `indexName` (string): Index name
- `total` (number): Number of results

#### GET `/deep-filter/filters-aggr-post-filters`

**Description**: Apply filters, aggregations, and post-filters  
**Query**:

- `indexName` (string): Index name
- `total` (number): Number of results

### 9. Search

#### GET `/search/search-using-from`

**Description**: Basic search with from/size pagination  
**Query**:

- `indexName` (string): Index name (default: "arfat-e-commerce")
- `query` (string): Search query
- `size` (number): Results per page (default: 60)
- `page` (number): Page number (default: 1)

#### GET `/search/search-with-yearly-aggregation`

**Description**: Search with yearly aggregation  
**Query**:

- `indexName` (string): Index name (default: "arfat-e-commerce")
- `query` (string): Search query
- `size` (number): Results per page (default: 60)
- `page` (number): Page number (default: 1)
- `year` (string): Comma-separated years to filter

#### GET `/search/search-with-enhanced-ux`

**Description**: Enhanced search with multiple features  
**Query**:

- `indexName` (string): Index name (default: "arfat-e-commerce")
- `query` (string): Search query
- `size` (number): Results per page (default: 10)
- `page` (number): Page number (default: 1)
- `year` (string): Year filter
- `categoryId` (string): Category filter
- `priceMin` (number): Minimum price
- `priceMax` (number): Maximum price
- `sort` (string): Sort option (relevance, priceAsc, priceDesc, rating, popularity)

#### GET `/search/search-with-dense-vector`

**Description**: Dense vector similarity search  
**Query**:

- `indexName` (string): Index name (default: "arfat-e-commerce-dense-vector")
- `query` (string): Search query
- `size` (number): Results per page (default: 10)
- `page` (number): Page number (default: 1)
- `year` (string): Year filter
- `categoryId` (string): Category filter
- `priceMin` (number): Minimum price
- `priceMax` (number): Maximum price
- `sort` (string): Sort option

#### POST `/search/bulk-sementic-insert`

**Description**: Bulk insert with semantic embeddings  
**Body**:

```json
{
  "indexName": "string" (optional, defaults to "arfat-e-commerce-dense-vector"),
  "total": number (optional, defaults to 60)
}
```

### 10. Puppeteer Scraping

#### GET `/puppeteer/get-image`

**Description**: Scrape e-commerce sites for product images  
**Query**:

- `query` (string): Search query for products
- `page` (number): Page number to scrape (default: 1)

## Error Handling

All endpoints return appropriate HTTP status codes:

- 200: Success
- 207: Multi-status (some operations failed)
- 400: Bad request
- 404: Not found
- 500: Internal server error

## Rate Limiting

No explicit rate limiting is implemented. Consider implementing rate limiting in production environments.

## Data Types

The API supports various Elasticsearch data types including:

- Text, keyword, long, integer, float, double
- Date, boolean, binary, IP
- Object, nested, flattened
- Geo-point, geo-shape
- Dense vector for embeddings

## Examples

### Creating an index:

```bash
curl -X POST http://localhost:4000/index \
  -H "Content-Type: application/json" \
  -d '{"indexName": "my-index"}'
```

### Searching documents:

```bash
curl "http://localhost:4000/search/search-with-enhanced-ux?query=laptop&size=10&page=1&categoryId=electronics"
```

### Vector search:

```bash
curl "http://localhost:4000/search/search-with-dense-vector?query=modern+laptop&size=5"
```

## Notes

1. All endpoints require a running Elasticsearch instance
2. Hugging Face endpoints require `HF_API_KEY` environment variable
3. For production use, consider adding authentication and rate limiting
4. The scraping functionality uses Puppeteer and may be blocked by some websites

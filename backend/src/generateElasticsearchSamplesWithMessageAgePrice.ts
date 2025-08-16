import { v4 as uuidv4 } from "uuid";
type RandomData = {
  message: string;
  id: string;
  age: number;
  price: number;
};
const messages = [
  "Hello world",
  "Elasticsearch rocks arfat",
  "Bulk indexing is cool  arfat",
  "TypeScript FTW  arfat",
  "AI is the future  arfat",
  "Keep learning  arfat",
  "Data-driven decisions  arfat",
  "Aggregation magic  arfat",
  "Scroll through docs",
  "Stay curious",
  "Cluster health is critical",
  "Index your thoughts",
  "Kibana for insights",
  "Log everything",
  "Relevance is key",
  "Fast search, happy users",
  "Analyze your text",
  "Query DSL is powerful",
  "Scalability matters",
  "Data is the new oil",
  "Snapshots save lives",
  "RESTful and robust",
  "Secure your cluster",
  "Mapping matters",
  "Zero downtime indexing",
  "Filters beat queries",
  "Structured and unstructured",
  "Observability simplified",
  "Optimize shards wisely",
  "Search that scales",
  "Document everything",
  "Open source forever",
  "Search relevance tuning",
  "Rank your results",
  "Elasticsearch in production",
];
export function generateElasticsearchSamplesWithMessageAgePrice(
  count: number
): RandomData[] {
  const result: RandomData[] = [];

  for (let i = 0; i < count; i++) {
    result.push({
      id: uuidv4(), // Ensure unique ID like item_1, item_2, ...
      message: messages[Math.floor(Math.random() * messages.length)],
      age: Math.floor(Math.random() * 60) + 18, // Age between 18–77
      price: parseFloat((Math.random() * 1000).toFixed(2)), // Price up to 1000.00
    });
  }

  return result;
}

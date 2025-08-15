import { faker } from "@faker-js/faker";

interface Product {
  id: string;
  name: string;
  description: string;
  shortDescription: string;
  price: number;
  categoryId: string;
  images: string[];
  sponsor: string;
  filters: string[];
  keywords: string[];
  rating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
  popularityScore: number;
}

const digitalCategories = [
  "software",
  "ebooks",
  "online-courses",
  "digital-art",
  "music",
  "games",
  "subscriptions",
];

const digitalFilters = [
  "cloud-based",
  "downloadable",
  "subscription",
  "one-time-purchase",
  "open-source",
  "premium",
  "freemium",
];

const productAdjectives = [
  "intuitive",
  "powerful",
  "engaging",
  "interactive",
  "modern",
  "user-friendly",
  "innovative",
];

// Custom function to generate realistic short descriptions
function generateShortDescription(
  categoryId: string,
  filters: string[]
): string {
  const adjective = faker.helpers.arrayElement(productAdjectives);
  const filter = faker.helpers.arrayElement(filters);
  const categoryName = categoryId.replace("-", " ");
  let description = `${adjective} ${categoryName} with ${filter} features`;
  const words = description.split(" ");
  const wordCount = faker.number.int({ min: 5, max: 10 });
  return words.slice(0, wordCount).join(" ");
}

function generateProducts(count: number): Product[] {
  return Array.from({ length: count }, () => {
    const categoryId = faker.helpers.arrayElement(digitalCategories);
    const numberOfImages = Math.max(2, Math.floor(Math.random() * 10));
    const createdDate = faker.date.past({ years: 2 });
    const updatedDate = faker.date.between({
      from: createdDate,
      to: new Date(),
    });
    const reviewCount = faker.number.int({ min: 0, max: 1000 });
    const rating = faker.number.int({ min: 0, max: 100 });
    const totalProductSell = faker.number.int({ min: 0, max: 10000 });
    const sellerFeedback = faker.number.int({ min: 0, max: 5000 });
    const productPositiveFeedback = reviewCount * (rating / 100);

    // Compute popularityScore
    const weight =
      0.5 * (1 + Math.log10(productPositiveFeedback + 1)) +
      0.3 * (1 + Math.log10(totalProductSell + 1)) +
      0.2 * (1 + Math.log10(sellerFeedback + 1));
    const popularityScore = Math.min(100, 10 * Math.log10(weight + 1) * 2);

    // Generate filters first to use in shortDescription
    const filters = faker.helpers.arrayElements(digitalFilters, {
      min: 1,
      max: 3,
    });

    // Generate keywords based on name, category, and filters
    const productName = faker.commerce.productName();
    const keywords = [
      ...productName.toLowerCase().split(" "),
      categoryId,
      ...filters,
    ];

    // Generate sponsor date (from 7 days ago to 365 days in the future)
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7); // 7 days ago
    const nextYear = new Date();
    nextYear.setDate(nextYear.getDate() + 365); // 365 days from now

    return {
      id: faker.string.uuid(),
      name: productName,
      description: faker.commerce.productDescription(),
      shortDescription: generateShortDescription(categoryId, filters),
      price: parseFloat(faker.commerce.price({ min: 0.01, max: 500 })),
      categoryId,
      images: Array.from({ length: numberOfImages }, () =>
        faker.image.urlLoremFlickr({
          category: categoryId,
          width: 800,
          height: 600,
        })
      ),
      sponsor: faker.date
        .between({ from: lastWeek, to: nextYear })
        .toISOString(),
      filters,
      keywords,
      rating,
      reviewCount,
      createdAt: createdDate.toISOString(),
      updatedAt: updatedDate.toISOString(),
      popularityScore,
    };
  });
}

export default generateProducts;

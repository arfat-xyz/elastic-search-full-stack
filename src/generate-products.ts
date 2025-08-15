import { faker } from "@faker-js/faker";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  images: string[];
  sponsor: string;
  filters: string[];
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

function generateProducts(count: number): Product[] {
  return Array.from({ length: count }, () => {
    const categoryId = faker.helpers.arrayElement(digitalCategories);
    const numberOfImages = Math.max(2, Math.floor(Math.random() * 10)); // Ensure at least 2 images
    return {
      id: faker.string.uuid(),
      name: faker.commerce.productName(),
      description: faker.commerce.productDescription(),
      price: parseFloat(faker.commerce.price({ min: 0.01, max: 500 })),
      categoryId,
      images: Array.from({ length: numberOfImages }, () =>
        faker.image.urlLoremFlickr({
          category: categoryId,
          width: 800,
          height: 600,
        })
      ),
      sponsor: faker.date.recent({ days: 365 }).toISOString(),
      filters: faker.helpers.arrayElements(digitalFilters, { min: 1, max: 3 }),
    };
  });
}

export default generateProducts;

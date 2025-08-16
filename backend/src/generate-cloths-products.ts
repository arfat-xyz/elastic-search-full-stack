import { faker } from "@faker-js/faker";

interface ClothingProduct {
  id: string;
  brand: string;
  color: string;
  model: string;
}

const clothingBrands = [
  "Nike",
  "Adidas",
  "Levi's",
  "Zara",
  "H&M",
  "Gucci",
  "Uniqlo",
];

const clothingColors = [
  "black",
  "white",
  "blue",
  "red",
  "green",
  "grey",
  "navy",
];

const clothingModels = [
  "classic",
  "modern",
  "retro",
  "athleisure",
  "tailored",
  "relaxed",
  "premium",
];

function generateClothingProducts(count: number): ClothingProduct[] {
  return Array.from({ length: count }, () => {
    const brand = faker.helpers.arrayElement(clothingBrands);
    const color = faker.helpers.arrayElement(clothingColors);
    const model = faker.helpers.arrayElement(clothingModels);

    return {
      id: faker.string.uuid(),
      brand,
      color,
      model,
    };
  });
}

export default generateClothingProducts;

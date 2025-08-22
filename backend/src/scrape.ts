import { Request, Response } from "express";
import puppeteer, { Browser, Page } from "puppeteer";
import { sendResponse } from "./response-handler";

interface ScrapingResult {
  site: string;
  images: string[];
  error?: string;
}

interface SearchResults {
  query: string;
  page: number;
  results: ScrapingResult[];
  totalImages: number;
}

// Helper function for random delay to mimic human behavior
const randomDelay = (min: number, max: number) =>
  new Promise((resolve) =>
    setTimeout(resolve, Math.floor(Math.random() * (max - min + 1)) + min)
  );

/**
 * Scrapes Amazon search results for product images
 */
async function scrapeAmazon(
  browser: Browser,
  query: string,
  page: number,
  delayMs: number = 1000
): Promise<ScrapingResult> {
  const result: ScrapingResult = { site: "amazon", images: [] };
  let pageInstance: Page | null = null;

  try {
    // Add random delay to avoid bot detection
    await randomDelay(delayMs, delayMs + 500);

    // Create a new page
    pageInstance = await browser.newPage();

    // Set a realistic user-agent and headers
    await pageInstance.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    );
    await pageInstance.setExtraHTTPHeaders({
      "Accept-Language": "en-US,en;q=0.9",
      Accept:
        "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
    });

    // Enable request interception to block unnecessary resources
    await pageInstance.setRequestInterception(true);
    pageInstance.on("request", (request) => {
      if (["font", "stylesheet", "media"].includes(request.resourceType())) {
        request.abort();
      } else {
        request.continue();
      }
    });

    // Navigate to the Amazon search page
    const encodedQuery = encodeURIComponent(query);
    const url = `https://www.amazon.com/s?k=${encodedQuery}&page=${page}`;
    console.log(`Navigating to: ${url}`);
    const response = await pageInstance.goto(url, {
      waitUntil: "networkidle2",
      timeout: 30000,
    });

    // Check for error pages (e.g., 500 or 503)
    const status = response?.status();
    if (status && (status >= 500 || status === 403)) {
      throw new Error(`Received HTTP ${status} error page`);
    }

    // Check for CAPTCHA
    const isCaptchaPresent = await pageInstance.$(
      "form[action='/errors/validateCaptcha']"
    );
    if (isCaptchaPresent) {
      throw new Error("CAPTCHA detected. Manual intervention required.");
    }

    // Check for error page images
    const isErrorPage = await pageInstance.$("img[src*='images/G/01/error/']");
    if (isErrorPage) {
      throw new Error("Amazon error page detected (e.g., 500/503)");
    }

    // Scroll to trigger dynamic content loading
    await pageInstance.evaluate(async () => {
      await new Promise((resolve) => {
        let totalHeight = 0;
        const distance = 100;
        const timer = setInterval(() => {
          const scrollHeight = document.body.scrollHeight;
          window.scrollBy(0, distance);
          totalHeight += distance;
          if (totalHeight >= scrollHeight) {
            clearInterval(timer);
            resolve(null);
          }
        }, 100);
      });
    });

    // Wait for product images with a specific selector
    try {
      await pageInstance.waitForSelector("img.s-image", { timeout: 15000 });
    } catch (error) {
      console.warn("img.s-image selector not found, trying fallback selector");
      await pageInstance.waitForSelector("img[data-image-source]", {
        timeout: 15000,
      });
    }

    // Extract product image URLs
    result.images = await pageInstance.$$eval(
      "img.s-image, img[data-image-source]",
      (imgs) =>
        imgs
          .map((img) => (img as HTMLImageElement).src)
          .filter(
            (src) =>
              src &&
              !src.includes("data:image") &&
              !src.includes("images/G/01/error/")
          )
    );

    // Log the number of images found
    console.log(`Found ${result.images.length} images on Amazon page ${page}`);
  } catch (error) {
    console.error(`Error scraping Amazon page ${page}:`, error);
    result.error = `Amazon page ${page} scraping failed: ${
      error instanceof Error ? error.message : "Unknown error"
    }`;
  } finally {
    if (pageInstance) {
      await pageInstance.close();
    }
  }

  return result;
}

/**
 * Scrapes G2A search results for product images
 */
// async function scrapeG2a(
//   browser: Browser,
//   query: string,
//   page: number,
//   delayMs: number = 1000,
//   retries: number = 3
// ): Promise<ScrapingResult> {
//   const result: ScrapingResult = { site: "g2a", images: [], error: undefined };
//   let pageInstance: Page | null = null;

//   for (let attempt = 1; attempt <= retries; attempt++) {
//     try {
//       // Add random delay to avoid bot detection
//       await randomDelay(delayMs, delayMs + 500);

//       // Create a new page
//       pageInstance = await browser.newPage();

//       // Set a realistic user-agent and headers
//       await pageInstance.setUserAgent(
//         "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
//       );
//       await pageInstance.setExtraHTTPHeaders({
//         "Accept-Language": "en-US,en;q=0.9",
//         Accept:
//           "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
//       });

//       // Enable request interception to block unnecessary resources
//       await pageInstance.setRequestInterception(true);
//       pageInstance.on("request", (request) => {
//         if (["font", "stylesheet", "media"].includes(request.resourceType())) {
//           request.abort();
//         } else {
//           request.continue();
//         }
//       });

//       // Simulate human-like mouse movements
//       await pageInstance.mouse.move(Math.random() * 800, Math.random() * 600, {
//         steps: 10,
//       });

//       // Navigate to the G2A search page
//       const encodedQuery = encodeURIComponent(query);
//       const url = `https://www.g2a.com/search?query=${encodedQuery}&page=${page}`;
//       console.log(`Attempt ${attempt} - Navigating to: ${url}`);
//       const response = await pageInstance.goto(url, {
//         waitUntil: "networkidle2",
//         timeout: 30000,
//       });

//       // Check for error pages (e.g., 500 or 503)
//       const status = response?.status();
//       if (status && (status >= 500 || status === 403)) {
//         await pageInstance.screenshot({
//           path: `g2a_error_page_${page}_attempt_${attempt}.png`,
//         });
//         throw new Error(`Received HTTP ${status} error page`);
//       }

//       // Check for CAPTCHA
//       const isCaptchaPresent = await pageInstance.$(
//         "form[action*='captcha'], div[class*='captcha'], div[id*='captcha'], div[class*='recaptcha']"
//       );
//       if (isCaptchaPresent) {
//         await pageInstance.screenshot({
//           path: `g2a_captcha_page_${page}_attempt_${attempt}.png`,
//         });
//         throw new Error("CAPTCHA detected. Manual intervention required.");
//       }

//       // Check for error page indicators
//       const isErrorPage = await pageInstance.$(
//         "img[src*='error'], div[class*='error'], div[id*='error']"
//       );
//       if (isErrorPage) {
//         await pageInstance.screenshot({
//           path: `g2a_error_page_${page}_attempt_${attempt}.png`,
//         });
//         throw new Error("G2A error page detected (e.g., 500/503)");
//       }

//       // Scroll to trigger dynamic content loading with random pauses
//       await pageInstance.evaluate(async () => {
//         await new Promise((resolve) => {
//           let totalHeight = 0;
//           const distance = 100;
//           const timer = setInterval(() => {
//             const scrollHeight = document.body.scrollHeight;
//             window.scrollBy(0, distance);
//             totalHeight += distance;
//             if (totalHeight >= scrollHeight) {
//               clearInterval(timer);
//               resolve(null);
//             }
//           }, Math.random() * 100 + 50); // Random interval between 50-150ms
//         });
//       });

//       // Wait for product images with a specific selector
//       try {
//         await pageInstance.waitForSelector("img[src*='cdn.g2a.com']", {
//           timeout: 15000,
//         });
//       } catch (error) {
//         console.warn(
//           `Attempt ${attempt} - Primary image selector not found, trying fallback selector`
//         );
//         await pageInstance.waitForSelector("img[class*='product-image']", {
//           timeout: 15000,
//         });
//       }

//       // Extract product image URLs
//       result.images = await pageInstance.$$eval(
//         "img[src*='cdn.g2a.com'], img[class*='product-image']",
//         (imgs) =>
//           imgs
//             .map((img) => (img as HTMLImageElement).src)
//             .filter(
//               (src) =>
//                 src && !src.includes("data:image") && !src.includes("error")
//             )
//       );

//       // Log the number of images found
//       console.log(
//         `Attempt ${attempt} - Found ${result.images.length} images on G2A page ${page}`
//       );
//       break; // Exit retry loop on success
//     } catch (error) {
//       console.error(
//         `Attempt ${attempt} - Error scraping G2A page ${page}:`,
//         error
//       );
//       result.error = `G2A page ${page} scraping failed: ${
//         error instanceof Error ? error.message : "Unknown error"
//       }`;
//       if (attempt === retries) {
//         console.error(`All ${retries} attempts failed for G2A page ${page}`);
//       } else {
//         // Wait before retrying with exponential backoff
//         await randomDelay(1000 * attempt, 1500 * attempt);
//       }
//     } finally {
//       if (pageInstance) {
//         await pageInstance.close();
//         pageInstance = null;
//       }
//     }
//   }

//   return result;
// }

/**
 * Core function that performs the e-commerce search
 */
async function searchEcommerceSitesCore(
  query: string,
  page: number = 1
): Promise<SearchResults> {
  let browser: Browser | null = null;

  try {
    browser = await puppeteer.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-web-security",
        "--disable-features=IsolateOrigins,site-per-process",
      ],
    });

    // Create an array of page numbers from 1 to the specified page
    const pageNumbers = Array.from({ length: page }, (_, i) => i + 1);

    // Scrape all pages concurrently for both Amazon and G2A
    const scrapeResults: ScrapingResult[] = await Promise.all([
      ...pageNumbers.map((pageNum) => scrapeAmazon(browser!, query, pageNum)),
      // ...pageNumbers.map((pageNum) => scrapeG2a(browser!, query, pageNum)),
    ]);

    // Merge results by site
    const siteMap: { [key: string]: ScrapingResult } = {};

    for (const result of scrapeResults) {
      const { site, images, error } = result;
      if (!siteMap[site]) {
        siteMap[site] = { site, images: [], error };
      }
      siteMap[site].images.push(...images);
      // If there's an error, append it to the existing error or set it
      if (error) {
        siteMap[site].error = siteMap[site].error
          ? `${siteMap[site].error}; ${error}`
          : error;
      }
    }

    // Convert siteMap to array
    const mergedResults: ScrapingResult[] = Object.values(siteMap);

    // Combine all images from all pages
    const totalImages = mergedResults.reduce(
      (sum, result) => sum + result.images.length,
      0
    );

    return {
      query,
      page,
      results: mergedResults,
      totalImages,
    };
  } catch (error) {
    console.error("Error in searchEcommerceSitesCore:", error);
    throw new Error(
      `Failed to complete search: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

/**
 * Express route handler for searching e-commerce sites
 */
async function searchEcommerceSites(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const query = (req.query.query as string) || "";
    const page = parseInt(req.query.page as string) || 1;
    console.log({ page, query });
    const results = await searchEcommerceSitesCore(query, page);

    sendResponse(res, 200, results, "Search completed successfully");
  } catch (error) {
    console.error("Error in searchEcommerceSites:", error);
    sendResponse(
      res,
      500,
      null,
      "Failed to complete search",
      error instanceof Error ? error.message : "Unknown error"
    );
  }
}

export const PuppeteerServices = { searchEcommerceSites };

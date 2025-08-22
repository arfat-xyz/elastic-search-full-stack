# Frontend Documentation: Elasticsearch API Tester

## Overview

This frontend application provides a professional interface for testing Elasticsearch server routes with three main functionalities:

1. API testing interface for Elasticsearch endpoints
2. Product search with advanced filtering capabilities
3. Amazon image scraping via Puppeteer

## Technology Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **UI Library**: React with hooks
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **State Management**: Zustand
- **Icons**: Lucide React

## Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── api-tester/        # API testing page
│   ├── search/            # Product search page
│   └── puppeteer/         # Image scraping page
├── components/            # Reusable components
│   ├── ui/               # shadcn/ui components
│   ├── ApiTesterComponent.tsx
│   ├── SearchComponent.tsx
│   └── NavigationLayer.tsx
├── lib/                   # Utilities and stores
│   ├── zustand.ts        # Zustand store configuration
│   ├── search-store.ts   # Search functionality store
│   ├── types.ts          # TypeScript type definitions
│   └── constant.ts       # Constants and configuration
```

## Key Components

### 1. NavigationLayer

Provides consistent navigation across all pages with:

- Base URL configuration input
- Navigation links to all main sections
- Responsive design

### 2. ApiTesterPage

Main component for API testing featuring:

- Endpoint browser with search and categorization
- Request configuration (path params, query params, body)
- Response visualization with formatting
- Request history tracking
- Favorite endpoints

### 3. SearchProductPage

Product search interface with:

- Search input with real-time filtering
- Multiple search algorithms selection
- Advanced filtering (year, category, price range)
- Pagination controls
- Performance metrics (query time)

### 4. ImageSearchComponent

Amazon image scraping tool with:

- Query and page number inputs
- Image results display with lazy loading
- URL export functionality
- Process explanation accordion

## State Management

The application uses Zustand for state management with three main stores:

### 1. useApiTesterStore

Manages API testing state including:

- Selected endpoints and categories
- Request parameters and history
- Response data

### 2. useSearchStore

Handles product search state including:

- Search query and results
- Filter selections
- Pagination data
- Performance metrics

## API Integration

The frontend communicates with a backend API at the configured base URL with these main endpoints:

### Search Endpoints

- `/search/search-using-from` - Basic search
- `/search/search-with-yearly-aggregation` - Search with aggregations
- `/search/search-with-enhanced-ux` - Enhanced search
- `/search/search-with-dense-vector` - Vector-based search

### Image Scraping Endpoint

- `/puppeteer/get-image` - Amazon image scraping

### Elasticsearch Management Endpoints

Various endpoints for index management, document CRUD operations, and search functionalities

## Styling Approach

- Uses Tailwind CSS for utility-first styling
- shadcn/ui components for consistent design
- Responsive grid layouts for all screen sizes
- Loading skeletons for better UX

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Environment Variables

Create a `.env.local` file with:

```env
# Optional: Set default API base URL
NEXT_PUBLIC_DEFAULT_API_URL=http://localhost:4000
```

## Usage Guide

### API Testing

1. Set your backend API base URL in the navigation header
2. Browse available endpoints by category or search
3. Configure path parameters, query strings, and request body as needed
4. Execute requests and view formatted responses
5. Review history or mark endpoints as favorites

### Product Search

1. Enter search terms in the query field
2. Select search algorithm based on your needs:
   - Basic search for simple queries
   - Yearly aggregation for time-based analysis
   - Enhanced UX for better performance
   - Dense vector for semantic search
3. Apply filters by year, category, or price range
4. Browse results with pagination

### Image Scraping

1. Enter search terms (e.g., "gta")
2. Specify which page of Amazon results to scrape
3. Execute search and view images from multiple sites
4. Download all image URLs as a text file

## Customization

### Adding New API Endpoints

Edit `lib/constant.ts` to add new endpoints to the `API_ENDPOINTS` array:

```typescript
{
  method: "GET",
  path: "/your-endpoint",
  description: "Endpoint description",
  summary: "Brief summary",
  inputs: "Required parameters",
  category: "Category Name"
}
```

### Modifying Styling

- Global styles: `app/globals.css`
- Component-specific styles: Tailwind classes in components
- Design system: shadcn/ui components configuration

## Performance Optimizations

- Image lazy loading with next/image
- Request debouncing in search
- Zustand selective state updates
- Pagination for large result sets
- Skeleton loading states

## Browser Support

- Chrome/Edge 88+
- Firefox 85+
- Safari 14+

## Troubleshooting

### Common Issues

1. **CORS errors**: Ensure backend allows requests from your frontend domain
2. **API connection failures**: Verify the base URL points to a running backend
3. **Missing images**: Check if image URLs are properly returned from the backend

### Debug Mode

Add `debug: true` to Zustand stores for development debugging:

```typescript
create<SearchState>(
  (set, get) => ({
    // ...state
  }),
  { name: "searchStore", debug: true }
);
```

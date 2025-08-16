import React, { Suspense } from "react";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import { Badge } from "./ui/badge";
import { Star } from "lucide-react";
import { Product } from "@/lib/types";

// Fallback component for Suspense
const ImageFallback = () => (
  <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground animate-pulse">
    Loading...
  </div>
);

const SingleProductCard = ({ product }: { product: Product }) => {
  return (
    <Card className="overflow-hidden">
      <div className="relative w-full h-48">
        {/* Fixed height for consistent image size */}
        <Suspense fallback={<ImageFallback />}>
          {product?.images && product?.images[0] ? (
            <Image
              width={320}
              height={180}
              src={product?.images[0] || "/placeholder.svg"}
              alt={product?.name}
              className="w-full h-full object-cover"
              style={{ aspectRatio: "16/9" }} // Enforce consistent aspect ratio
              loading="lazy" // Enable lazy loading
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" // Responsive sizes
              quality={75} // Optimize image quality for faster loading
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground">
              No Image
            </div>
          )}
        </Suspense>
        <div className="absolute top-2 right-2">
          <Badge variant="secondary">${product?.price}</Badge>
        </div>
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold text-sm mb-2 line-clamp-2">
          {product?.name}
        </h3>
        <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
          {product?.shortDescription}
        </p>
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span>{product?.rating}/100</span>
            <span className="text-muted-foreground">
              ({product?.reviewCount})
            </span>
          </div>
          <Badge variant="outline" className="text-xs">
            {product?.categoryId}
          </Badge>
        </div>
        {product?.filters && product?.filters.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {product?.filters
              .slice(0, 2)
              .map((filter: string, index: number) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {filter}
                </Badge>
              ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SingleProductCard;

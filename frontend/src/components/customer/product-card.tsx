'use client';

import { memo, useCallback } from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Product } from '@/types/customer';
import { PRODUCT_CATEGORIES } from '@/types/customer';
import { formatCurrency } from '@/lib/utils';
import { Package, ShoppingCart } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onSelect?: (product: Product) => void;
}

export const ProductCard = memo(
  function ProductCard({ product, onSelect }: ProductCardProps) {
    const handleSelect = useCallback(() => {
      onSelect?.(product);
    }, [onSelect, product]);
  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-md">
      <div className="aspect-square bg-gray-100 flex items-center justify-center">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <Package className="h-12 w-12 text-gray-400" />
        )}
      </div>
      <CardContent className="p-3">
        <Badge variant="secondary" className="mb-2 text-xs">
          {PRODUCT_CATEGORIES[product.category]}
        </Badge>
        <h3 className="font-semibold text-sm line-clamp-2 min-h-[2.5rem]">
          {product.name}
        </h3>
        {product.brand && (
          <p className="text-xs text-muted-foreground mt-1">{product.brand}</p>
        )}
        <p className="text-primary font-bold mt-2">
          {formatCurrency(product.price)}
        </p>
      </CardContent>
      <CardFooter className="p-3 pt-0">
        <Button
          className="w-full"
          size="sm"
          onClick={handleSelect}
          disabled={!product.in_stock}
        >
          {product.in_stock ? (
            <>
              <ShoppingCart className="h-4 w-4 mr-2" />
              Thêm vào đơn
            </>
          ) : (
            'Hết hàng'
          )}
        </Button>
      </CardFooter>
    </Card>
    );
  },
  (prev, next) => prev.product.id === next.product.id && prev.product.in_stock === next.product.in_stock
);

'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { customerApi, customerKeys } from '@/lib/api/customer';
import { ProductCard } from '@/components/customer/product-card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import type { Product, ProductCategory } from '@/types/customer';
import { PRODUCT_CATEGORIES } from '@/types/customer';
import { Search } from 'lucide-react';

export default function ProductsPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ProductCategory | null>(null);

  const { data: products, isLoading } = useQuery({
    queryKey: customerKeys.productList({ search, category: category ?? undefined }),
    queryFn: () =>
      customerApi.getProducts({
        search: search || undefined,
        category: category ?? undefined,
      }),
  });

  const handleSelectProduct = (product: Product) => {
    router.push(`/customer/orders/new?product=${product.id}`);
  };

  const categories = Object.entries(PRODUCT_CATEGORIES) as [ProductCategory, string][];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Sản phẩm</h1>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Tìm kiếm sản phẩm..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Category filter */}
      <div className="flex gap-2 flex-wrap">
        <Badge
          variant={category === null ? 'default' : 'outline'}
          className="cursor-pointer"
          onClick={() => setCategory(null)}
        >
          Tất cả
        </Badge>
        {categories.map(([key, label]) => (
          <Badge
            key={key}
            variant={category === key ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => setCategory(category === key ? null : key)}
          >
            {label}
          </Badge>
        ))}
      </div>

      {/* Product grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-square w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : products && products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={handleSelectProduct}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          <p>Không tìm thấy sản phẩm nào</p>
        </div>
      )}
    </div>
  );
}

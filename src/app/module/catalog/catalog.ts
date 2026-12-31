import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable, InjectionToken } from '@angular/core';

export interface Category {
  slug: string;
  name: string;
}

export interface CatalogQuery {
  minPrice?: string;
  maxPrice?: string;
  category: string;
  q: string;
  inStock: boolean;
  sort: 'featured' | 'newest' | 'price-asc' | 'price-desc';
  offset: number;
  limit: number;
}

export interface Product {
  image: { alt: string; thumbnail: string; card: string; large: string } | null;
  slug: string;
  name: string;
  brand: string;
  price: string;
  compareAt: string | null;
  available: boolean;
  color: string | null;
  swatch: string | null;
}

export interface Variant extends Pick<
  Product,
  'price' | 'compareAt' | 'available' | 'color' | 'swatch'
> {
  id: string;
  sku: string;
  size: string | null;
  images: NonNullable<Product['image']>[];
}
export interface ProductDetail extends Pick<Product, 'slug' | 'name' | 'brand'> {
  description: string | null;
  care: string | null;
  variants: Variant[];
}

export const API_BASE = new InjectionToken<string>('API base URL', {
  factory: () => environment.apiBase,
});

@Injectable({ providedIn: 'root' })
export class Catalog {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE);

  detail(slug: string) {
    return this.http.get<ProductDetail>(this.base + '/products/' + encodeURIComponent(slug), {
      timeout: environment.requestTimeoutMs,
    });
  }

  categories() {
    return this.http.get<readonly Category[]>(this.base + '/categories', {
      timeout: environment.requestTimeoutMs,
    });
  }

  list(query: CatalogQuery) {
    return this.http.get<readonly Product[]>(this.base + '/products', {
      params: { ...query },
      timeout: environment.requestTimeoutMs,
    });
  }
}

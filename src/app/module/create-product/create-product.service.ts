import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_BASE } from '../catalog/catalog';

export interface CreatedProduct {
  id: string;
  slug: string;
  status: 'draft' | 'live';
  variantCount: number;
}
export interface CreateVariant {
  sku: string;
  color?: string;
  size?: string;
  price: string;
  compareAt?: string;
  stock: number;
}
export interface CreatePayload {
  name: string;
  slug: string;
  brand: string;
  category: string;
  description: string;
  care: string;
  status: CreatedProduct['status'];
  variants: CreateVariant[];
}
@Injectable({ providedIn: 'root' })
export class CreateProductService {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE);
  create(product: CreatePayload, files: File[]) {
    const form = new FormData();
    form.append('product', JSON.stringify(product));
    for (const file of files) form.append('images', file, file.name);
    return this.http.post<CreatedProduct>(this.base + '/admin/products', form);
  }
}

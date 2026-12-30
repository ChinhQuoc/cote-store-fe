import { HttpClient } from '@angular/common/http';
import { inject, Injectable, InjectionToken } from '@angular/core';

export interface Product {
  slug: string;
  name: string;
  brand: string;
  price: string;
  available: boolean;
  color: string | null;
  swatch: string | null;
}

export const API_BASE = new InjectionToken<string>('API base URL', {
  factory: () => 'http://localhost:3000/api/v1',
});

@Injectable({ providedIn: 'root' })
export class Catalog {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE);

  list() {
    return this.http.get<readonly Product[]>(this.base + '/products', { timeout: 5000 });
  }
}

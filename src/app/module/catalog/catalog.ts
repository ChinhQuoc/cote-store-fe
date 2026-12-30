import { environment } from '../../../environments/environment';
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
  factory: () => environment.apiBase,
});

@Injectable({ providedIn: 'root' })
export class Catalog {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE);

  list() {
    return this.http.get<readonly Product[]>(this.base + '/products', {
      timeout: environment.requestTimeoutMs,
    });
  }
}

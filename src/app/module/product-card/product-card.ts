import { Component, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import type { Product } from '../catalog/catalog';
@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss',
})
export class ProductCard {
  readonly product = input.required<Product>();
  readonly first = input(false);
  readonly encodeSlug = encodeURIComponent;
}

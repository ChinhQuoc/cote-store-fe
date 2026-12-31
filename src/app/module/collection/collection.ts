import { Component, inject, signal } from '@angular/core';
import { ProductCard } from '../product-card/product-card';
import { toSignal } from '@angular/core/rxjs-interop';
import { InputTextModule } from 'primeng/inputtext';
import { catchError, of, startWith, Subject, switchMap, timer } from 'rxjs';
import { Catalog, type CatalogQuery } from '../catalog/catalog';

@Component({
  imports: [ProductCard, InputTextModule],
  templateUrl: './collection.html',
  styleUrl: './collection.scss',
})
export class Collection {
  readonly showPrice = signal(false);
  readonly priceError = signal(false);

  applyPrice(minPrice: string, maxPrice: string) {
    this.priceError.set(!!maxPrice && Number(minPrice) > Number(maxPrice));
    if (!this.priceError()) this.update({ minPrice, maxPrice });
  }

  readonly pageSize = 12;
  readonly filters = signal<CatalogQuery>({
    category: '',
    q: '',
    sort: 'featured',
    inStock: false,
    offset: 0,
    limit: this.pageSize + 1,
  });
  private readonly catalog = inject(Catalog);
  readonly reloadCategories = new Subject<void>();
  readonly categories = toSignal(
    this.reloadCategories.pipe(
      startWith(undefined),
      switchMap(() => this.catalog.categories().pipe(catchError(() => of(null)))),
    ),
  );
  private readonly changes = new Subject<boolean>();
  readonly products = toSignal(
    this.changes.pipe(
      startWith(false),
      switchMap((debounce) =>
        (debounce ? timer(300) : of(0)).pipe(
          switchMap(() => this.catalog.list(this.filters())),
          catchError(() => of(null)),
          startWith(undefined),
        ),
      ),
    ),
  );

  update(changes: Partial<CatalogQuery>, debounce = false) {
    this.filters.update((current) => ({ ...current, offset: 0, ...changes }));
    this.changes.next(debounce);
  }

  page(direction: number) {
    this.update({ offset: this.filters().offset + direction * this.pageSize });
  }
}

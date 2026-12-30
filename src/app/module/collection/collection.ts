import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { InputTextModule } from 'primeng/inputtext';
import { catchError, of } from 'rxjs';
import { Catalog } from '../catalog/catalog';

@Component({
  imports: [CurrencyPipe, InputTextModule],
  template: `
    <header>
      <div>
        <small>CÔTE</small>
        <h1>Collection</h1>
      </div>
      <label
        ><i class="pi pi-search" aria-hidden="true"></i>
        <input
          pInputText
          type="search"
          aria-label="Search by product or brand"
          placeholder="Search by product or brand"
          (input)="query.set($event.target.value)"
      /></label>
    </header>
    @if (products() === undefined) {
      <p role="status">Loading collection…</p>
    } @else if (products() === null) {
      <p role="alert">Unable to load this collection.</p>
    } @else {
      <section aria-label="Products" aria-live="polite">
        @for (item of results(); track item.slug) {
          <article>
            <div class="fabric" [style.--cloth]="item.swatch">
              <span>{{ item.color }}</span>
            </div>
            <small>{{ item.brand }}</small>
            <h2>{{ item.name }}</h2>
            {{ item.price | currency: 'USD' : 'symbol' : '1.0-2' }}
            @if (!item.available) {
              · Sold out
            }
          </article>
        } @empty {
          <p>{{ products()?.length ? 'No matching products.' : 'No products published yet.' }}</p>
        }
      </section>
    }
  `,
  styleUrl: './collection.scss',
})
export class Collection {
  readonly query = signal('');
  readonly products = toSignal(
    inject(Catalog)
      .list()
      .pipe(catchError(() => of(null))),
  );
  readonly results = computed(() => {
    const term = this.query().trim().toLowerCase();
    return (this.products() ?? []).filter((product) =>
      (product.name + ' ' + product.brand).toLowerCase().includes(term),
    );
  });
}

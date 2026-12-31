import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, linkedSignal, RESPONSE_INIT } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { catchError, of, startWith, switchMap, tap } from 'rxjs';
import { Catalog, type Variant } from '../catalog/catalog';

@Component({
  imports: [CurrencyPipe],
  templateUrl: './product.html',
  styleUrl: './product.scss',
})
export class ProductPage {
  readonly route = inject(ActivatedRoute);
  private readonly catalog = inject(Catalog);
  private readonly response = inject(RESPONSE_INIT);
  private readonly title = inject(Title);
  readonly product = toSignal(
    this.route.paramMap.pipe(
      switchMap((params) =>
        this.catalog.detail(params.get('slug')!).pipe(
          tap((item) => this.title.setTitle(item.name + ' | CÔTE')),
          catchError((error) => {
            const status = error.status === 404 ? 404 : 503;
            if (this.response) this.response.status = status;
            return of(status);
          }),
          startWith(undefined),
        ),
      ),
    ),
  );
  readonly item = computed(() => {
    const result = this.product();
    return typeof result === 'object' ? result : undefined;
  });
  readonly variants = computed(() => this.item()?.variants ?? []);
  readonly selected = linkedSignal(() => this.variants()[0]);
  readonly index = linkedSignal({ source: this.selected, computation: () => 0 });
  readonly colors = computed(() =>
    this.variants().filter(
      (v, i, all) => v.color && all.findIndex((other) => other.color === v.color) === i,
    ),
  );
  readonly sizes = computed(() =>
    this.variants()
      .filter((v) => v.color === this.selected()?.color && v.size)
      .sort(
        (a, b) =>
          this.sizeRank(a.size!) - this.sizeRank(b.size!) ||
          a.size!.localeCompare(b.size!, undefined, { numeric: true }),
      ),
  );

  private sizeRank(size: string) {
    const index = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'].indexOf(size);
    return index < 0 ? 100 : index;
  }

  slugPath() {
    return encodeURIComponent(this.route.snapshot.paramMap.get('slug')!);
  }
  chooseColor(choice: Variant) {
    const sameSize = this.variants().find(
      (v) => v.color === choice.color && v.size === this.selected().size && v.available,
    );
    this.selected.set(
      sameSize ?? this.variants().find((v) => v.color === choice.color && v.available) ?? choice,
    );
  }
}

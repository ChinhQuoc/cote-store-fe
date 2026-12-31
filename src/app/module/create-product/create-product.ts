import { Component, inject, OnDestroy, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  CreateProductService,
  type CreatedProduct,
  type CreateVariant,
} from './create-product.service';

function slugify(text: string) {
  return text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
function options(text: string) {
  const values = [
    ...new Set(
      text
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean),
    ),
  ];
  return values.length ? values : [undefined];
}

@Component({
  imports: [FormsModule],
  templateUrl: './create-product.html',
  styleUrl: './create-product.scss',
})
export class CreateProduct implements OnDestroy {
  private readonly api = inject(CreateProductService);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly result = signal<CreatedProduct | null>(null);
  name = '';
  slug = '';
  brand = '';
  category = '';
  description = '';
  care = '';
  colors = '';
  sizes = '';
  private customSlug = false;
  variants: CreateVariant[] = [{ sku: '', price: '', stock: 0 }];
  photos: { file: File; url: string }[] = [];
  private generated = new WeakMap<CreateVariant, string>();

  rename(name: string) {
    this.name = name;
    if (!this.customSlug) this.changeSlug(slugify(name), false);
  }
  changeSlug(value: string, custom = true) {
    this.slug = value;
    this.customSlug = custom;
    this.generate();
  }
  generate() {
    const colors = options(this.colors),
      sizes = options(this.sizes);
    if (colors.length * sizes.length > 100) {
      this.error.set('Use up to 100 combinations.');
      return;
    }
    const previous = this.variants;
    this.variants = colors.flatMap((color) =>
      sizes.map((size) => {
        const current = previous.find((row) => row.color === color && row.size === size);
        const sku = [this.slug.slice(0, 38), color && slugify(color), size && slugify(size)]
          .filter(Boolean)
          .join('-')
          .toUpperCase()
          .slice(0, 80);
        const row = current ?? {
          sku,
          price: previous[0].price,
          compareAt: previous[0].compareAt,
          stock: previous[0].stock,
          color,
          size,
        };
        if (!row.sku || this.generated.get(row) === row.sku) row.sku = sku;
        this.generated.set(row, sku);
        return row;
      }),
    );
    this.error.set('');
  }
  choose(input: HTMLInputElement) {
    const files = Array.from(input.files ?? []);
    input.value = '';
    if (
      files.length + this.photos.length > 3 ||
      files.some(
        (file) =>
          file.size > 15 * 1024 * 1024 ||
          !['image/jpeg', 'image/png', 'image/webp'].includes(file.type),
      )
    ) {
      this.error.set('Choose up to three JPEG, PNG or WebP files, each up to 15 MiB.');
      return;
    }
    this.photos.push(...files.map((file) => ({ file, url: URL.createObjectURL(file) })));
    this.error.set('');
  }
  remove(i: number) {
    URL.revokeObjectURL(this.photos[i].url);
    this.photos.splice(i, 1);
  }
  ngOnDestroy() {
    this.photos.forEach((p) => URL.revokeObjectURL(p.url));
  }
  save(status: CreatedProduct['status']) {
    if (this.busy() || this.result()) return;
    if (status === 'live' && !this.photos.length) {
      this.error.set('Add an image before publishing.');
      return;
    }
    if (options(this.colors).length * options(this.sizes).length > 100) {
      this.error.set('Use up to 100 combinations.');
      return;
    }
    this.generate();
    const variants = this.variants.map((row) => ({
      ...row,
      sku: row.sku.trim().toUpperCase(),
      compareAt: row.compareAt || undefined,
    }));
    if (new Set(variants.map((row) => row.sku)).size !== variants.length) {
      this.error.set('Each SKU must be unique.');
      return;
    }
    const invalid = variants.find(
      (row) => row.compareAt && Number(row.compareAt) <= Number(row.price),
    );
    if (invalid) {
      this.error.set(
        invalid.sku +
          ': Original price must exceed the selling price. Leave it blank if there is no discount.',
      );
      return;
    }
    this.busy.set(true);
    this.error.set('');
    this.api
      .create(
        {
          name: this.name,
          slug: this.slug,
          brand: this.brand,
          category: this.category,
          description: this.description,
          care: this.care,
          status,
          variants,
        },
        this.photos.map((p) => p.file),
      )
      .subscribe({
        next: (created) => {
          this.result.set(created);
          this.busy.set(false);
        },
        error: (err) => {
          this.busy.set(false);
          this.error.set(
            err.status === 403
              ? 'Product creation is disabled on this server.'
              : err.error?.message ||
                  'Could not confirm creation. Check the product before retrying.',
          );
        },
      });
  }
}

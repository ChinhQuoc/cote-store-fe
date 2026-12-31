import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CreateProduct } from './create-product';
function setup() {
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  const fixture = TestBed.createComponent(CreateProduct);
  const form = fixture.componentInstance;
  form.rename('Áo Đỏ');
  form.brand = 'Vale';
  form.category = 'Shirts';
  form.variants[0].price = '75.50';
  return { form, http: TestBed.inject(HttpTestingController) };
}
it('generates the matrix and preserves edited stock on existing SKUs', () => {
  const { form } = setup();
  form.colors = 'Ink, Sand';
  form.sizes = 'S, M';
  form.generate();
  expect(form.slug).toBe('ao-do');
  expect(form.variants).toHaveLength(4);
  form.variants[1].stock = 5;
  form.sizes = 'S, M, L';
  form.generate();
  expect(form.variants[1]).toMatchObject({ sku: 'AO-DO-INK-M', price: '75.50', stock: 5 });
});
it('submits drafts only once without credentials', () => {
  const { form, http } = setup();
  form.save('draft');
  form.save('draft');
  const req = http.expectOne('/api/v1/admin/products');
  expect(req.request.headers.get('Authorization')).toBeNull();
  expect(JSON.parse(req.request.body.get('product')).status).toBe('draft');
  req.flush({ id: '1', slug: 'ao-do', status: 'draft', variantCount: 1 });
  expect(form.result()?.status).toBe('draft');
  http.verify();
});
it('requires an image before publishing', () => {
  const { form, http } = setup();
  form.save('live');
  expect(form.error()).toContain('image');
  http.verify();
});

it('rejects an original price below the selling price before posting', () => {
  const { form, http } = setup();
  form.variants[0].price = '20';
  form.variants[0].compareAt = '18';
  form.save('draft');
  expect(form.error()).toContain('Original price');
  http.verify();
});

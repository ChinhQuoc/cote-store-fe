import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Catalog } from '../catalog/catalog';
import { ProductPage } from './product';

function setup(missing = false) {
  const image = { alt: 'Shirt', large: '/large.webp', thumbnail: '/small.webp' };
  const variant = {
    color: 'Sand',
    available: true,
    size: 'S',
    images: [image, { ...image, large: '/alt.webp' }],
    price: '30.00',
    compareAt: '45.00',
  };
  const variants = [
    { ...variant, id: '1' },
    { ...variant, id: '2', size: 'M', price: '35.00' },
    { ...variant, id: '3', color: 'Ink', available: false, size: 'M' },
    { ...variant, id: '4', color: 'Ink', images: [] },
  ];
  TestBed.configureTestingModule({
    providers: [
      { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ slug: 'shirt' })) } },
      {
        provide: Catalog,
        useValue: {
          detail: () =>
            missing ? throwError(() => ({ status: 404 })) : of({ name: 'Shirt', variants }),
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(ProductPage);
  fixture.detectChanges();
  return { fixture, root: fixture.nativeElement as HTMLElement };
}
it('updates price and switches to an available size when the new color lacks stock', () => {
  const { fixture, root } = setup();
  root.querySelectorAll<HTMLButtonElement>('.size')[1].click();
  fixture.detectChanges();
  expect(root.querySelector('.price')?.textContent).toContain('$35');
  root.querySelectorAll<HTMLButtonElement>('.thumb')[1].click();
  fixture.detectChanges();
  expect(root.querySelector('.photo img')?.getAttribute('src')).toBe('/alt.webp');
  root.querySelectorAll<HTMLButtonElement>('.color')[1].click();
  fixture.detectChanges();
  expect(fixture.componentInstance.selected().id).toBe('4');
  expect(fixture.componentInstance.index()).toBe(0);
  expect(root.querySelectorAll<HTMLButtonElement>('.size')[1].disabled).toBe(true);
});
it('shows a missing product message', () => {
  expect(setup(true).root.textContent).toContain('Product not found');
});

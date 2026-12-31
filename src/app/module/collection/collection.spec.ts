import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Collection } from './collection';

describe('Collection', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(Collection);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/v1/categories').flush([{ slug: 'demo-shirts', name: 'Shirts' }]);
    fixture.detectChanges();
    const request = http.expectOne((r) => r.method === 'GET' && r.url === '/api/v1/products');
    expect(request.request.params.get('limit')).toBe('13');
    return { fixture, request, http, root: fixture.nativeElement as HTMLElement };
  }

  it('renders API prices and filters by brand', async () => {
    const { fixture, request, root, http } = setup();
    const items = [
      {
        slug: 'top',
        name: 'Top',
        brand: 'Nord',
        available: true,
        price: '145.00',
        color: null,
        swatch: null,
      },
      {
        slug: 'coat',
        name: 'Coat',
        brand: 'Vale',
        available: false,
        price: '210.00',
        color: 'Black',
        swatch: '#000000',
      },
    ];
    request.flush(items);
    fixture.detectChanges();
    expect(root.textContent).toContain('$145');
    expect(root.textContent).toContain('Sold out');
    const input = root.querySelector('input')!;
    input.value = ' NORD ';
    input.dispatchEvent(new Event('input'));
    await new Promise((resolve) => setTimeout(resolve, 350));
    const search = http.expectOne((r) => r.params.get('q') === 'NORD');
    search.flush(items.slice(0, 1));
    fixture.detectChanges();
    http.verify();
    expect(root.querySelectorAll('article')).toHaveLength(1);
    expect(root.textContent).toContain('Top');
  });

  it('uses the extra row for navigation and cancels the previous page on filter changes', () => {
    const { fixture, request, http, root } = setup();
    request.flush(
      Array.from({ length: 13 }, (_, index) => ({
        slug: String(index),
        name: 'Shirt',
        brand: 'Vale',
        available: true,
        price: '20.00',
        color: null,
        swatch: null,
      })),
    );
    fixture.detectChanges();
    expect(root.querySelectorAll('article')).toHaveLength(12);
    root.querySelectorAll('nav button').item(1).dispatchEvent(new Event('click'));
    const pending = http.expectOne((r) => r.params.get('offset') === '12');
    const stock = root.querySelector<HTMLInputElement>('input[type=checkbox]')!;
    stock.checked = true;
    stock.dispatchEvent(new Event('change'));
    expect(pending.cancelled).toBe(true);
    http
      .expectOne((r) => r.params.get('inStock') === 'true' && r.params.get('offset') === '0')
      .flush([]);
    fixture.detectChanges();
    expect(root.textContent).toContain('No matching products');
    http.verify();
  });

  it('filters by slug and resets to all products', () => {
    const { fixture, http, root, request } = setup();
    request.flush([]);
    const buttons = root.querySelectorAll<HTMLButtonElement>('.categories button');
    buttons[1].click();
    http
      .expectOne(
        (r) => r.params.get('category') === 'demo-shirts' && r.params.get('offset') === '0',
      )
      .flush([]);
    fixture.detectChanges();
    expect(buttons[1].getAttribute('aria-pressed')).toBe('true');
    expect(root.textContent).toContain('No matching products');
    buttons[0].click();
    http.expectOne((r) => r.params.get('category') === '').flush([]);
    http.verify();
  });

  it('renders responsive product images and keeps the fallback on error', () => {
    const { fixture, request, root } = setup();
    request.flush([
      {
        slug: 'coat',
        name: 'Coat',
        brand: 'Vale',
        price: '120.00',
        available: true,
        image: {
          alt: 'Coat front',
          thumbnail: '/160.webp',
          card: '/480.webp',
          large: '/1200.webp',
        },
      },
    ]);
    fixture.detectChanges();
    const img = root.querySelector<HTMLImageElement>('article img')!;
    expect(img.alt).toBe('Coat front');
    expect(img.srcset).toContain('/1200.webp 1200w');
    img.dispatchEvent(new Event('error'));
    expect(img.hidden).toBe(true);
    expect(root.querySelector('.fabric')).toBeTruthy();
  });

  it('rejects reversed price bounds and sends valid decimals', () => {
    const { fixture, request, http } = setup();
    request.flush([]);
    fixture.componentInstance.applyPrice('30', '10');
    expect(fixture.componentInstance.priceError()).toBe(true);
    http.verify();
    fixture.componentInstance.applyPrice('10.25', '30');
    http
      .expectOne((r) => r.params.get('minPrice') === '10.25' && r.params.get('maxPrice') === '30')
      .flush([]);
    http.verify();
  });

  it('shows an empty catalog', () => {
    const { fixture, request, root } = setup();
    request.flush([]);
    fixture.detectChanges();
    expect(root.textContent).toContain('No products published');
  });

  it('displays API failures', () => {
    const { fixture, request, root } = setup();
    request.flush(null, { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();
    expect(root.querySelector('[role=alert]')).toBeTruthy();
    expect(root.querySelector('header small')?.textContent).toBe('CÔTE');
  });
});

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
    const request = TestBed.inject(HttpTestingController).expectOne({
      method: 'GET',
      url: 'http://localhost:3000/api/v1/products',
    });
    return { fixture, request, root: fixture.nativeElement as HTMLElement };
  }

  it('renders API prices and filters by brand', async () => {
    const { fixture, request, root } = setup();
    request.flush([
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
    ]);
    fixture.detectChanges();
    expect(root.textContent).toContain('$145');
    expect(root.textContent).toContain('Sold out');
    const input = root.querySelector('input')!;
    input.value = ' NORD ';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(root.querySelectorAll('article')).toHaveLength(1);
    expect(root.textContent).toContain('Top');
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

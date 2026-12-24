import { describe, expect, it } from 'vitest';
import { breadcrumbJsonLd, businessJsonLd, faqPageJsonLd, itemListJsonLd, jsonLdText, offersJsonLd, serviceJsonLd } from './json-ld';

describe('jsonLdText', () => {
  it('cannot close its own script tag and still reads back the same', () => {
    const data = faqPageJsonLd([{ question: 'A </script> question', answer: '<b>no</b>' }]);
    const text = jsonLdText(data);
    expect(text).not.toContain('<');
    expect(JSON.parse(text)).toEqual(data);
  });
});

describe('breadcrumbJsonLd', () => {
  it('numbers the crumbs in order with full addresses', () => {
    const d = breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Questions', path: '/faq' }], 'https://demo.example');
    expect(d.itemListElement.map((x) => [x.position, x.name, x.item])).toEqual([
      [1, 'Home', 'https://demo.example/'],
      [2, 'Questions', 'https://demo.example/faq'],
    ]);
  });
});

const BASE = 'https://demo.example';
const written = (d: unknown) => JSON.parse(jsonLdText(d));

describe('businessJsonLd', () => {
  it('names the business and its website, and writes a phone number only when given one', () => {
    const [business, website] = written(businessJsonLd('TravelAgency', { name: 'Acme Cabs', logoUrl: '/files/1/fleet/a.webp', areaServed: 'Pune' }, BASE))['@graph'];
    expect(business).toEqual({ '@type': 'TravelAgency', '@id': `${BASE}/#business`, name: 'Acme Cabs', url: BASE, logo: `${BASE}/files/1/fleet/a.webp`, image: `${BASE}/files/1/fleet/a.webp`, areaServed: 'Pune' });
    expect(website.publisher['@id']).toBe(business['@id']);
    expect(written(businessJsonLd('TravelAgency', { name: 'Acme Cabs', telephone: '+910000000000' }, BASE))['@graph'][0].telephone).toBe('+910000000000');
  });
});

describe('offersJsonLd', () => {
  it('leaves out a missing price and 0, and writes a price per unit', () => {
    expect(offersJsonLd([{ price: 0, currency: 'INR' }, { price: null, currency: 'INR' }])).toBeUndefined();
    expect(written(offersJsonLd([{ name: 'Sedan', price: 3000, currency: 'INR' }, { price: 12, currency: 'INR', unit: 'KMT' }]))).toEqual([
      { '@type': 'Offer', name: 'Sedan', price: 3000, priceCurrency: 'INR' },
      { '@type': 'Offer', priceSpecification: { '@type': 'UnitPriceSpecification', price: 12, priceCurrency: 'INR', unitCode: 'KMT' } },
    ]);
  });
});

describe('serviceJsonLd and itemListJsonLd', () => {
  it('writes full addresses and says who provides it', () => {
    const s = written(serviceJsonLd('TaxiService', { name: 'Pune to Goa taxi', path: '/routes/pune-goa', images: ['/files/1/fleet/a.webp'] }, 'Acme Cabs', BASE));
    expect([s.url, s.image, s.provider.name, 'offers' in s]).toEqual([`${BASE}/routes/pune-goa`, [`${BASE}/files/1/fleet/a.webp`], 'Acme Cabs', false]);
    expect(itemListJsonLd([{ name: 'Pune to Goa', path: '/routes/pune-goa' }], BASE).itemListElement[0]).toEqual({ '@type': 'ListItem', position: 1, name: 'Pune to Goa', url: `${BASE}/routes/pune-goa` });
  });
});

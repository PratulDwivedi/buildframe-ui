import { describe, expect, it } from 'vitest';
import { breadcrumbJsonLd, faqPageJsonLd, jsonLdText } from './json-ld';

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

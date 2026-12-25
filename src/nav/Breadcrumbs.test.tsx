import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Breadcrumbs } from './Breadcrumbs';

afterEach(cleanup);
const trail = [{ name: 'Home', path: '/' }, { name: 'Buy', path: '/buy' }, { name: 'Green Park', path: '/project/green-park' }];

describe('Breadcrumbs', () => {
  it('links every crumb but the last, which is the page itself', () => {
    const { container } = render(<Breadcrumbs trail={trail} base="https://acme.example.com" />);
    expect([...container.querySelectorAll('nav a')].map((a) => a.getAttribute('href'))).toEqual(['/', '/buy']);
    const last = container.querySelector('[aria-current="page"]');
    expect(last?.textContent).toBe('Green Park');
    expect(last?.closest('a')).toBeNull();
  });
  it('writes a BreadcrumbList with the same names in the same order as the visible trail', () => {
    const { container } = render(<Breadcrumbs trail={trail} base="https://acme.example.com" />);
    const ld = JSON.parse(container.querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(ld['@type']).toBe('BreadcrumbList');
    expect(ld.itemListElement.map((i: { name: string }) => i.name)).toEqual(trail.map((c) => c.name));
    expect(ld.itemListElement[1].item).toBe('https://acme.example.com/buy');
  });
});

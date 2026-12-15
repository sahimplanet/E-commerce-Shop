import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  extractCategories,
  filterAndSortProducts,
  validateAuthForm,
  validateProductInput,
  validateShippingInput,
} from './storeLogic';
import type { CartItem, Product } from '../types';

test('calculateCartTotals handles empty cart and shipping threshold', () => {
  const empty = calculateCartTotals([]);
  assert.equal(empty.itemCount, 0);
  assert.equal(empty.subtotal, 0);
  assert.equal(empty.shippingCost, 0);
  assert.equal(empty.total, 0);

  const underThreshold: CartItem[] = [
    {
      productId: 'p1',
      title: 'Stoneware Cup',
      category: 'Kitchen',
      price: 45,
      variant: 'Sand',
      quantity: 2,
      emoji: '🍵',
    },
  ];
  const res1 = calculateCartTotals(underThreshold);
  assert.equal(res1.itemCount, 2);
  assert.equal(res1.subtotal, 90);
  assert.equal(res1.shippingCost, 12);
  assert.equal(res1.total, 102);
  assert.equal(res1.amountToFreeShipping, 60);

  const overThreshold: CartItem[] = [
    {
      productId: 'p1',
      title: 'Stoneware Cup',
      category: 'Kitchen',
      price: 85,
      variant: 'Sand',
      quantity: 2,
      emoji: '🍵',
    },
  ];
  const res2 = calculateCartTotals(overThreshold);
  assert.equal(res2.subtotal, 170);
  assert.equal(res2.shippingCost, 0);
  assert.equal(res2.total, 170);
  assert.equal(res2.amountToFreeShipping, 0);
});

test('filterAndSortProducts filters by category and search query and sorts cleanly', () => {
  const products: Product[] = [
    {
      id: '1',
      ownerId: 'u1',
      title: 'Linen Overshirt',
      category: 'Apparel',
      price: 120,
      description: 'Heavyweight Belgian linen.',
      variants: ['M', 'L'],
      stock: 4,
      emoji: '🧥',
      createdAt: '2026-12-01T10:00:00.000Z',
    },
    {
      id: '2',
      ownerId: 'u1',
      title: 'Brass Desk Lamp',
      category: 'Lighting',
      price: 240,
      description: 'Brushed solid brass shade.',
      variants: ['Default'],
      stock: 3,
      emoji: '🕯️',
      createdAt: '2026-12-02T10:00:00.000Z',
    },
  ];

  assert.deepEqual(extractCategories(products), ['Apparel', 'Lighting']);
  const lampOnly = filterAndSortProducts(products, {
    query: 'brass',
    category: 'All',
    sortBy: 'newest',
  });
  assert.equal(lampOnly.length, 1);
  assert.equal(lampOnly[0].id, '2');

  const asc = filterAndSortProducts(products, {
    query: '',
    category: 'All',
    sortBy: 'price-asc',
  });
  assert.deepEqual(
    asc.map((p) => p.id),
    ['1', '2'],
  );
});

test('validation helpers catch invalid product, auth, and shipping payloads', () => {
  assert.ok(
    validateProductInput({
      title: 'A',
      category: 'Home',
      price: 10,
      stock: 1,
      description: 'Valid description',
    }),
  );
  assert.equal(
    validateProductInput({
      title: 'Oak Tray',
      category: 'Home',
      price: 48,
      stock: 5,
      description: 'Hand-finished solid white oak.',
    }),
    null,
  );

  assert.ok(
    validateAuthForm('signup', {
      name: '',
      email: 'bad-email',
      password: '123',
    }),
  );
  assert.equal(
    validateAuthForm('signin', {
      name: '',
      email: 'buyer@example.com',
      password: 'password123',
    }),
    null,
  );

  assert.ok(
    validateShippingInput({
      fullName: 'Ada',
      email: 'bad',
      phone: '12',
      address: '',
      city: '',
      postalCode: '',
    }),
  );
  assert.equal(
    validateShippingInput({
      fullName: 'Ada Lovelace',
      email: 'ada@example.com',
      phone: '555-0192',
      address: '10 Analytical Way',
      city: 'London',
      postalCode: 'SW1A 1AA',
    }),
    null,
  );
});

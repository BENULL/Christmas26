import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCanonicalShareUrl } from './shareUrl';

test('keeps GitHub Pages repository subpath with trailing slash', () => {
  assert.equal(
    buildCanonicalShareUrl('https://alice.github.io', '/winter-dessert/'),
    'https://alice.github.io/winter-dessert/',
  );
});

test('adds trailing slash to extensionless GitHub Pages subpath', () => {
  assert.equal(
    buildCanonicalShareUrl('https://alice.github.io', '/winter-dessert'),
    'https://alice.github.io/winter-dessert/',
  );
});

test('strips trailing index.html on subpath and root domain', () => {
  assert.equal(
    buildCanonicalShareUrl('https://alice.github.io', '/winter-dessert/index.html'),
    'https://alice.github.io/winter-dessert/',
  );
  assert.equal(
    buildCanonicalShareUrl('https://dessert.example.com', '/index.html'),
    'https://dessert.example.com/',
  );
});

test('handles root custom domain cleanly', () => {
  assert.equal(
    buildCanonicalShareUrl('https://dessert.example.com', '/'),
    'https://dessert.example.com/',
  );
  assert.equal(
    buildCanonicalShareUrl('https://dessert.example.com/', ''),
    'https://dessert.example.com/',
  );
});

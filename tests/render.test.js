import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { injectContent, repoTitle } from '../src/lib/render.js';
import { loadData } from '../scripts/load-data.mjs';
import { fixtureRoot, repoRoot } from './fixture.js';

const html = readFileSync(join(repoRoot, 'index.html'), 'utf8');
const data = () => loadData({ root: fixtureRoot(), env: {} });

test('the page is filled and every menu link has a target', () => {
  const out = injectContent(html, data());
  assert.doesNotMatch(out, /<!--(head|page)-->/);
  const links = out.match(/<nav[\s\S]*?<\/nav>/)[0].match(/#\w+/g);
  for (const id of ['games', 'tools', 'film', 'contact']) assert.ok(links.includes('#' + id), id);
  for (const l of links) assert.match(out, new RegExp(`<section id="${l.slice(1)}"`));
});
test('placeholder text and the sections it would fill never reach the page', () => {
  const d = data();
  Object.assign(d.site, { tagline: '[PLACEHOLDER] x', about: '[PLACEHOLDER] x', cv: { summary: '[PLACEHOLDER] x', pdf: '' } });
  d.favorites = { games: [], films: [], tech: [], books: [{ title: '[PLACEHOLDER] Novel', author: '[PLACEHOLDER] A', year: 2000, why: '' }] };
  const out = injectContent(html, d);
  assert.doesNotMatch(out, /PLACEHOLDER/);
  for (const id of ['about', 'cv', 'favorites']) assert.doesNotMatch(out, new RegExp(`#${id}|id="${id}"`));
});
test('written text appears', () => {
  const d = data();
  Object.assign(d.site, { tagline: 'Hello there.', about: 'I build things.', cv: { summary: 'Ten years.', pdf: 'cv.pdf' } });
  d.favorites.books = [{ title: 'Dune', author: 'Frank Herbert', year: 1965, why: 'Sand.' }];
  const out = injectContent(html, d);
  for (const t of ['Hello there.', 'I build things.', 'Ten years.', 'href="/cv.pdf"', 'Dune', 'Frank Herbert', '1965', 'Sand.']) assert.ok(out.includes(t), t);
});
test('hostile text is escaped', () => {
  const d = data();
  d.projects.tech[0].description = '<img src=x onerror=alert(1)> $& $\'';
  const out = injectContent(html, d);
  assert.doesNotMatch(out, /<img src=x/);
  assert.ok(out.includes('&lt;img src=x onerror=alert(1)&gt; $&amp; $&#39;'));
});
test('empty lists and missing repo fields leave no trace', () => {
  const d = data();
  assert.doesNotMatch(injectContent(html, d), />[^<]*\b(undefined|null)\b/);
  d.projects = { games: [], tech: [], cinema: [] };
  assert.doesNotMatch(injectContent(html, d), /#(games|tools|film)\b/);
});
test('repo names become readable, chosen titles stay as written', () => {
  assert.equal(repoTitle({ name: 'movie-database-app', title: 'movie-database-app' }), 'Movie database app');
  assert.equal(repoTitle({ name: '2D_Platform', title: '2D_Platform' }), '2D Platform');
  assert.equal(repoTitle({ name: 'wavtoflac', title: 'WAV to FLAC' }), 'WAV to FLAC');
});

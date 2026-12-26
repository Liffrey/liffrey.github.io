// Builds the page's HTML from content at build time, so every word is in the page before any script runs.
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = s => String(s).replace(/[&<>"']/g, c => ESC[c]);

// Text only Liffrey can write is marked [PLACEHOLDER] in content/ and never reaches a visitor.
const real = text => (text.startsWith('[PLACEHOLDER]') ? '' : text);
const paragraphs = text => real(text).split('\n').filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('');

// "movie-database-app" reads as "Movie database app"; a title set in projects.extra.json is left alone.
export function repoTitle({ name, title }) {
  if (title !== name) return title;
  const words = name.replace(/[-_]+/g, ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const row = (level, title, url, text, facts) => {
  const name = url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(title)}</a>` : esc(title);
  return `<li><h${level}>${name}</h${level}>${paragraphs(text)}<span class="facts">${facts.filter(Boolean).map(f => `<span>${esc(f)}</span>`).join('')}</span></li>`;
};
const list = rows => (rows.length ? `<ul class="rows">${rows.join('')}</ul>` : '');

const projects = items => list(items.map(p => row(3, repoTitle(p), p.url, p.description, [p.language, p.updated.slice(0, 4)])));
function favorites(title, items) {
  const rows = list(items.filter(f => real(f.title)).map(f => row(4, f.title, '', f.why, [f.author && real(f.author), f.year])));
  return rows && `<h3 class="group">${title}</h3>${rows}`;
}
const cv = ({ summary, pdf }) => paragraphs(summary) + (pdf ? `<p><a class="button" href="/${esc(pdf)}" download>Download CV</a></p>` : '');
const contact = links => links.length && `<ul class="contact">${links.map(c => `<li><a href="${esc(c.url)}" rel="me noopener" target="_blank">${esc(c.label)}</a></li>`).join('')}</ul>`;

// id, title, the shape the dots take (src/shapes.js), text. A section without text is left out.
const sections = ({ site, projects: p, favorites: f }) => [
  ['about', 'About', 'smile', paragraphs(site.about)],
  ['games', 'Games', 'gamepad', projects(p.games)],
  ['tools', 'Tools', 'prompt', projects(p.tech)],
  ['film', 'Film', 'reel', projects(p.cinema)],
  ['favorites', 'Favorites', 'heart', favorites('Games', f.games) + favorites('Films', f.films) + favorites('Books', f.books) + favorites('Tech', f.tech)],
  ['cv', 'CV', 'page', cv(site.cv)],
  ['contact', 'Contact', 'at', contact(site.contact)],
].filter(([, , , text]) => text);

function page(d) {
  const all = sections(d);
  const links = all.map(([id, title]) => `<a href="#${id}">${title}</a>`).join('');
  return `<header class="bar"><nav aria-label="Sections">${links}</nav></header>` +
    `<main><div class="hero" id="top" data-shape="name"><h1>${esc(d.site.name)}</h1><p>${esc(lead(d.site))}</p></div>` +
    all.map(([id, title, shape, text]) => `<section id="${id}" data-shape="${shape}" aria-labelledby="h-${id}">` +
      `<div class="slot" aria-hidden="true"></div><div class="words"><h2 id="h-${id}">${title}</h2>${text}</div></section>`).join('\n') + '</main>';
}

const lead = site => real(site.tagline) || 'Games, tools and film projects.';

function head(site) {
  const url = `https://${site.github.toLowerCase()}.github.io/`, name = esc(site.name), about = esc(lead(site));
  return `<title>${name}</title><meta name="description" content="${about}"><meta property="og:type" content="website">` +
    `<meta property="og:url" content="${url}"><meta property="og:title" content="${name}"><meta property="og:description" content="${about}">` +
    `<meta property="og:image" content="${url}share.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">` +
    '<meta name="twitter:card" content="summary_large_image">';
}

export function injectContent(html, d) {
  const parts = { head: head(d.site), page: page(d) };
  // A replacer function, because a replacement string would expand "$&" found in content.
  return html.replace(/<!--(head|page)-->/g, (_, key) => parts[key]);
}

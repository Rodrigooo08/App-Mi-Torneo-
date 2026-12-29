// @vitest-environment jsdom
import { expect, test } from 'vitest';
import { parseNews } from './parseNews';

const PAGE_URL = 'https://example.com/club/noticias.html';
const parse = (articles: string) => parseNews(`<main>${articles}</main>`, PAGE_URL);

test('reads topic, date, title, text and images in page order', () => {
  const news = parse(`
    <article>
      <img src="img/a.jpg" alt="Cancha">
      <span>Destacado</span><span>Escuela de fútbol</span>
      <h2> La escuela
        ya es parte </h2>
      <p>Entrena de lunes a viernes.</p>
      <a href="contacto.html">Quiero sumarme</a>
    </article>
    <article data-news-category="deportes">
      <span>Deportes</span><span>16 de diciembre de 2026</span><h3>Prueba</h3><p>Uno.</p><p>Dos.</p>
    </article>`);
  expect(news).toEqual([
    {
      title: 'La escuela ya es parte',
      topic: 'Destacado',
      detail: 'Escuela de fútbol',
      paragraphs: ['Entrena de lunes a viernes.'],
      images: [{ src: 'https://example.com/club/img/a.jpg', alt: 'Cancha' }],
    },
    { title: 'Prueba', topic: 'Deportes', detail: '16 de diciembre de 2026', paragraphs: ['Uno.', 'Dos.'], images: [] },
  ]);
});

test('skips articles without a title and tolerates missing parts', () => {
  expect(parse('<article><p>Sin título</p></article><article><h3>Solo título</h3></article>')).toEqual([
    { title: 'Solo título', topic: '', detail: '', paragraphs: [], images: [] },
  ]);
});

test('keeps only https images', () => {
  const [item] = parse('<article><h3>X</h3><img src="javascript:alert(1)"><img src="data:image/png;base64,AA"><img></article>');
  expect(item.images).toEqual([]);
});

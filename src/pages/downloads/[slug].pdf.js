// The quality parameters sheet as a PDF, one per commodity, built from the
// same rows as the page's table (src/data/commodities.js) at build time, with
// the Aevum Global logo as a watermark. /downloads/clinker.pdf, /downloads/limestone.pdf.
import PDFDocument from 'pdfkit';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { commodities } from '../../data/commodities.js';
import { site, contact } from '../../data/site.js';

export function getStaticPaths() {
  return commodities.map((c) => ({ params: { slug: c.slug }, props: { c } }));
}

export async function GET({ props: { c } }) {
  return new Response(await sheet(c), { headers: { 'Content-Type': 'application/pdf' } });
}

// The site's own faces. The latin subsets carry no ≤ ≥ or subscript digits,
// so bounds are set as words and subscripts are drawn small and dropped.
const FONT = join(process.cwd(), 'node_modules/@fontsource');
const SANS = join(FONT, 'albert-sans/files/albert-sans-latin-400-normal.woff');
const SERIF = join(FONT, 'spectral/files/spectral-latin-400-normal.woff');

const INK = '#14261d';
const DIM = '#4f5d55';
const LINE = '#d8d2c4';
const ACCENT = '#604c2c';

const W = 595.28, H = 841.89, M = 56; // A4, in points
const LOGO = join(process.cwd(), 'src/assets/logo');

const labelOf = (p) => /^(.*?)\s*\(([^)]+)\)$/.exec(p)?.slice(1) ?? [p, ''];
const boundOf = (v) => {
  const m = /^(max|min)\s+(.*)$/.exec(v || '');
  return m ? [m[1], m[2]] : ['', v];
};

// Text with real subscripts: '₂' is drawn as a small '2' below the baseline.
const SUB = /([₀-₉]+)/;
const runs = (text) => text.replace(/­/g, '').split(SUB).filter(Boolean)
  .map((t) => (SUB.test(t) ? { t: [...t].map((ch) => ch.charCodeAt(0) - 0x2080).join(''), sub: true } : { t }));
function rich(doc, text, x, baseline, size) {
  for (const r of runs(text)) {
    const s = r.sub ? size * 0.68 : size;
    doc.fontSize(s).text(r.t, x, baseline + (r.sub ? size * 0.2 : 0), { lineBreak: false, baseline: 'alphabetic' });
    x += doc.widthOfString(r.t);
  }
  return x;
}

// A logo from the brand set (src/assets/logo), drawn as vectors with its own
// fills and its horizon gradient, scaled to `height` with its top-left at
// (x, y). Returns the drawn width.
function logo(doc, name, x, y, height) {
  const svg = readFileSync(join(LOGO, `aevum-${name}.svg`), 'utf8');
  const [vx, vy, vw, vh] = svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
  const grad = /<linearGradient[^>]*x1="([^"]+)"[^>]*x2="([^"]+)"[^>]*>(.*?)<\/linearGradient>/s.exec(svg);
  const scale = height / vh;
  doc.save().translate(x, y).scale(scale).translate(-vx, -vy);
  for (const [, fill, d] of svg.matchAll(/<path fill="([^"]+)" d="([^"]+)"/g)) {
    let paint = fill;
    if (fill.startsWith('url(') && grad) {
      paint = doc.linearGradient(+grad[1], 0, +grad[2], 0);
      for (const [, at, color, alpha] of grad[3].matchAll(/offset="([^"]+)" stop-color="([^"]+)"(?: stop-opacity="([^"]+)")?/g)) {
        paint.stop(+at, color, alpha === undefined ? 1 : +alpha);
      }
    }
    doc.path(d).fill(paint);
  }
  doc.restore();
  return vw * scale;
}

// the stacked logo, faint and upright in the middle of the page
function watermark(doc) {
  const h = 290, w = h * 864 / 543.78;
  doc.save().opacity(0.06);
  logo(doc, 'stacked-on-light', W / 2 - w / 2, H / 2 - h / 2, h);
  doc.restore();
}

function sheet(c) {
  const doc = new PDFDocument({
    size: 'A4',
    margin: 0,
    info: { Title: `${c.name}: quality parameters`, Author: site.legalName, Subject: 'Quality parameters' },
  });
  doc.registerFont('sans', SANS);
  doc.registerFont('serif', SERIF);
  const chunks = [];
  doc.on('data', (d) => chunks.push(d));
  const done = new Promise((resolve) => doc.on('end', () => resolve(Buffer.concat(chunks))));

  watermark(doc);

  // masthead: the horizontal lockup, the brand's letterhead logo
  logo(doc, 'horizontal-on-light', M, 44, 32);
  const domain = site.domain.replace(/^https?:\/\//, '');
  doc.font('sans').fontSize(8.5).fillColor(DIM);
  doc.text(domain, W - M - doc.widthOfString(domain), 66, { lineBreak: false, baseline: 'alphabetic' });
  doc.moveTo(M, 88).lineTo(W - M, 88).lineWidth(0.6).strokeColor(LINE).stroke();

  // title block
  doc.font('sans').fontSize(7.5).fillColor(ACCENT)
    .text('QUALITY PARAMETERS', M, 122, { characterSpacing: 1.6, lineBreak: false, baseline: 'alphabetic' });
  doc.font('serif').fontSize(26).fillColor(INK)
    .text(c.name.toUpperCase(), M, 154, { characterSpacing: 2, lineBreak: false, baseline: 'alphabetic' });
  let y = 176;
  doc.font('serif').fontSize(10.5).fillColor(INK);
  if (c.specStandard) { doc.text(c.specStandard, M, y, { width: W - 2 * M }); y = doc.y + 6; }
  doc.font('serif').fontSize(9.5).fillColor(DIM).text(c.specsNote, M, y, { width: W - 2 * M });
  y = doc.y + 26;

  // the table: name, guaranteed and typical right-aligned in lanes, unit
  const GUAR = 418, TYP = 492, UNIT = 500;
  const label = (t, x, right = false) => {
    doc.font('sans').fontSize(7).fillColor(DIM);
    const w = doc.widthOfString(t, { characterSpacing: 1.2 });
    doc.text(t, right ? x - w : x, y, { characterSpacing: 1.2, lineBreak: false, baseline: 'alphabetic' });
  };
  // a sheet with no guaranteed figures (one tested sample) shows typical only
  const guaranteed = c.specs.some((r) => r.spec);
  label('PARAMETER', M); if (guaranteed) label('GUARANTEED', GUAR, true); label('TYPICAL', TYP, true);
  y += 8;

  let group = null;
  for (const r of c.specs) {
    if ((r.group || '') !== group) {
      group = r.group || '';
      if (group) {
        y += 22;
        doc.font('sans').fontSize(7).fillColor(ACCENT)
          .text(group.toUpperCase(), M, y, { characterSpacing: 1.2, lineBreak: false, baseline: 'alphabetic' });
        y += 7;
      }
    }
    doc.moveTo(M, y).lineTo(W - M, y).lineWidth(0.5).strokeColor(LINE).stroke();
    const base = y + 13.5;
    const [name, symbol] = labelOf(r.param);
    doc.font('serif').fillColor(INK);
    let x = rich(doc, name, M, base, 10);
    if (symbol) { doc.fillColor(DIM); rich(doc, symbol, x + 5, base, 8.5); }

    const [bound, figure] = boundOf(r.spec);
    if (guaranteed) {
      doc.font('serif').fontSize(10).fillColor(figure ? INK : DIM);
      const fig = figure || '–';
      const fw = doc.widthOfString(fig);
      doc.text(fig, GUAR - fw, base, { lineBreak: false, baseline: 'alphabetic' });
      if (bound) {
        doc.font('sans').fontSize(7.5).fillColor(ACCENT);
        doc.text(bound, GUAR - fw - 4 - doc.widthOfString(bound), base, { lineBreak: false, baseline: 'alphabetic' });
      }
    }
    doc.font('serif').fontSize(10).fillColor(r.typical ? INK : DIM);
    const typ = r.typical || '–';
    doc.text(typ, TYP - doc.widthOfString(typ), base, { lineBreak: false, baseline: 'alphabetic' });
    if (r.unit) doc.font('serif').fontSize(8.5).fillColor(DIM).text(r.unit, UNIT, base, { lineBreak: false, baseline: 'alphabetic' });
    y += 20;
  }
  doc.moveTo(M, y).lineTo(W - M, y).lineWidth(0.5).strokeColor(LINE).stroke();

  // footer
  doc.moveTo(M, H - 60).lineTo(W - M, H - 60).lineWidth(0.6).strokeColor(LINE).stroke();
  doc.font('sans').fontSize(8).fillColor(DIM)
    .text(`${site.legalName}  ·  ${contact.email}  ·  ${domain}`, M, H - 42, { lineBreak: false, baseline: 'alphabetic' });

  doc.end();
  return done;
}

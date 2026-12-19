import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import sharp from 'sharp';
export type BookEntry = { title: string; text: string; file?: { bytes: Uint8Array; type: string } };
export class BookError extends Error {}
export function pdfText(text: string) {
  return text.normalize('NFC').replace(/[^\x20-\x7e\xa0-\xff\n\r\t]/gu, '?');
}
export async function buildJourneyPdf(title: string, entries: BookEntry[]) {
  const doc = await PDFDocument.create(),
    sans = await doc.embedFont(StandardFonts.Helvetica),
    serif = await doc.embedFont(StandardFonts.TimesRomanItalic);
  const ink = rgb(0.12, 0.22, 0.31),
    rose = rgb(0.59, 0.27, 0.38),
    paper = rgb(0.93, 0.96, 0.98),
    white = rgb(1, 1, 1);
  doc.setTitle(pdfText(title));
  doc.setAuthor('Jornada da Gestante');
  const sheet = () => {
    const p = doc.addPage([595, 842]);
    p.drawLine({ start: { x: 52, y: 63 }, end: { x: 543, y: 63 }, color: paper, thickness: 2 });
    p.drawText('Jornada da Gestante', { x: 52, y: 40, size: 11, font: serif, color: ink });
    p.drawText(String(doc.getPageCount()).padStart(2, '0'), {
      x: 522,
      y: 40,
      size: 10,
      font: sans,
      color: rose,
    });
    return p;
  };
  let page = sheet(),
    y = 510;
  function write(value: string, size: number, face = sans, center = false) {
    function line(s: string) {
      if (y < 90) {
        page = sheet();
        y = 767;
      }
      page.drawText(s, {
        x: center ? (595 - face.widthOfTextAtSize(s, size)) / 2 : 52,
        y,
        size,
        font: face,
        color: ink,
      });
      y -= size * 1.45;
    }
    for (const para of pdfText(value)
      .replaceAll('\t', '  ')
      .split(/\r\n?|\n/)) {
      let str = '';
      for (const word of para.split(' ')) {
        if (str && face.widthOfTextAtSize(str + ' ' + word, size) > 490) {
          line(str);
          str = '';
        }
        if (str) str += ' ';
        for (const char of word) {
          if (face.widthOfTextAtSize(str + char, size) > 490) {
            line(str);
            str = '';
          }
          str += char;
        }
      }
      line(str);
    }
  }
  page.drawRectangle({ x: 0, y: 0, width: 595, height: 842, color: paper });
  page.drawRectangle({ x: 33, y: 33, width: 529, height: 776, borderColor: white, borderWidth: 2 });
  page.drawCircle({ x: 297, y: 606, size: 46, color: white });
  page.drawSvgPath(
    'M 0 15 C -9 5 -26 -3 -17 -15 C -11 -22 -3 -16 0 -11 C 4 -16 12 -22 18 -15 C 26 -3 10 5 0 15 Z',
    { x: 297, y: 603, color: rose },
  );
  write(title, 36, serif, true);
  y -= 20;
  write('J O R N A D A    D A    G E S T A N T E', 10, sans, true);
  for (const [i, entry] of entries.entries()) {
    page = sheet();
    y = 739;
    page.drawText('M E M Ó R I A    /    ' + String(i + 1).padStart(2, '0'), {
      x: 52,
      y: 777,
      size: 10,
      font: sans,
      color: rose,
    });
    write(entry.title, 25, serif);
    y -= 15;
    const f = entry.file;
    if (f && f.type !== 'application/pdf') {
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(f.type))
        throw new BookError('Formato de foto indisponível.');
      const bytes = await sharp(f.bytes, { limitInputPixels: 25_000_000 })
        .rotate()
        .resize({ width: 1440, height: 1440, fit: 'inside', withoutEnlargement: true })
        .flatten({ background: '#fff' })
        .jpeg({ quality: 82 })
        .toBuffer();
      const image = await doc.embedJpg(bytes),
        size = image.scaleToFit(491, 405);
      y -= size.height;
      page.drawImage(image, { x: (595 - size.width) / 2, y, ...size });
      y -= 36;
    }
    write(entry.text, 13);
    if (f?.type === 'application/pdf') {
      const source = await PDFDocument.load(f.bytes, { ignoreEncryption: false });
      if (source.getPageCount() > 30)
        throw new BookError('Um dos PDFs tem mais de 30 páginas. Use uma seleção menor.');
      const pages = await doc.copyPages(source, source.getPageIndices());
      pages.forEach((p) => doc.addPage(p));
    }
  }
  const result = await doc.save();
  if (result.length > 4 * 1024 * 1024)
    throw new BookError('O livro excedeu 4 MB. Divida os registros em seleções menores.');
  return result;
}

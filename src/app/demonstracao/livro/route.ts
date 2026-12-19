import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { buildJourneyPdf } from '@/lib/journey-pdf';
export const dynamic = 'force-static';
export async function GET() {
  const photo = async (name: string) => ({
    type: 'image/webp',
    bytes: await readFile(join(process.cwd(), 'public', name + '.webp')),
  });
  const pdf = await buildJourneyPdf('Enquanto a gente te esperava', [
    {
      title: 'Semana 8 · A primeira carta',
      text: 'Hoje escrevi seu nome a lápis no caderno. Ainda temos uma lista de possibilidades, mas foi a primeira vez que vi um deles no papel.',
      file: await photo('diario'),
    },
    {
      title: 'Semana 20 · Um lugar na gaveta',
      text: 'Guardamos o primeiro par de sapatinhos. Sua irmã escolheu a gaveta e deixou junto um desenho de nós quatro.',
      file: await photo('sapatinhos'),
    },
    {
      title: 'Semana 32 · Uma tarde em casa',
      text: 'Quis guardar a luz desta tarde. Um dia vou te contar quais músicas a gente ouvia enquanto imaginava sua chegada.\n\nÁlbum de demonstração. História e imagens ilustrativas.',
      file: await photo('jornada'),
    },
  ]);
  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="album-exemplo.pdf"',
    },
  });
}

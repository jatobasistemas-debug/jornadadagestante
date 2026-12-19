'use client';
import { useState, useEffect } from 'react';
import { BookHeart, CalendarDays, MessagesSquare, Heart, ArrowRight } from 'lucide-react';
import { weeklyPage } from '@/content/guide';
import { GestationProgress } from './gestation-progress';
import { BabyDevelopmentMap } from './baby-development-map';
import { AddCalendar } from './add-calendar';
const tabs = [
  ['Semana', Heart],
  ['Diário e álbum', BookHeart],
  ['Lembretes', CalendarDays],
  ['Comunidade', MessagesSquare],
] as const;
export function Preview() {
  const [tab, choose] = useState(0),
    [week, change] = useState(20),
    [story, write] = useState(
      'Hoje, guardamos o primeiro par de sapatinhos. Sua irmã escolheu o lugar na gaveta.',
    ),
    [picture, show] = useState(''),
    [saved, setSaved] = useState(false),
    [error, report] = useState('');
  const { prompt, reading, trimester } = weeklyPage(week);
  useEffect(
    () => () => {
      if (picture) URL.revokeObjectURL(picture);
    },
    [picture],
  );
  return (
    <div className="preview">
      <GestationProgress
        age={{ week, trimester, day: 2, progress: Math.min(100, (week * 7 + 2) / 2.8) }}
        hasActive
      />
      <nav className="tools" aria-label="Experimente a Jornada">
        {tabs.map(([title, Icon], index) => (
          <button key={index} aria-pressed={index === tab} onClick={() => choose(index)}>
            <Icon />
            {title}
          </button>
        ))}
      </nav>
      {tab === 0 && (
        <section className="sample">
          <img src={'/' + reading.image + '.webp'} alt="" />
          <div className="stack">
            <label>
              Explorar a semana
              <select value={week} onChange={(e) => change(+e.target.value)}>
                {Array.from({ length: 40 }, (_, i) => (
                  <option key={i} value={i + 1}>
                    Semana {i + 1}
                  </option>
                ))}
              </select>
            </label>
            <h2>{reading.title}</h2>
            <p>{reading.text}</p>
            <blockquote>{prompt}</blockquote>
            <button onClick={() => choose(1)}>
              Escrever no diário <ArrowRight size={18} />
            </button>
          </div>
        </section>
      )}
      {tab === 0 && <BabyDevelopmentMap key={week} currentWeek={week} referenceWeek={week} />}
      {tab === 1 && (
        <section className="sample">
          <img src={picture || '/sapatinhos.webp'} alt="Foto da página de exemplo" />
          <div className="stack">
            <p className="kicker">Diário privado · Semana {week}</p>
            <h2>Uma página da nossa história</h2>
            {saved ? (
              <>
                <blockquote>{story}</blockquote>
                <button className="secondary" onClick={() => setSaved(false)}>
                  Editar página
                </button>
              </>
            ) : (
              <>
                <label>
                  Relato
                  <textarea value={story} onChange={(e) => write(e.target.value)} maxLength={800} rows={4} />
                </label>
                <label>
                  Escolher foto de teste
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (
                        file &&
                        (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 12000000)
                      ) {
                        report('Use uma foto JPG, PNG ou WebP de até 12 MB.');
                        return;
                      }
                      report('');
                      show(file ? URL.createObjectURL(file) : '');
                    }}
                  />
                </label>
                {error && <p role="alert">{error}</p>}
                <button onClick={() => setSaved(true)}>Visualizar página</button>
              </>
            )}
            <a href="/demonstracao/livro">Baixar um álbum de exemplo (PDF)</a>
            <p className="form-note">
              O PDF usa fotos e relatos fictícios. Sua foto de teste não sai do dispositivo.
            </p>
          </div>
        </section>
      )}
      {tab === 2 && (
        <section className="sample">
          <img src="/diario.webp" alt="" />
          <div className="stack">
            <p className="kicker">Minha agenda</p>
            <h2>Uma data para lembrar</h2>
            <p>
              Use a data que combinou com sua equipe. Importe o arquivo no calendário do celular e confira o
              alerta de um dia antes. O compromisso aparece sem detalhes pessoais.
            </p>
            <AddCalendar />
            <p className="form-note">
              Na conta, quando disponíveis, SMS e WhatsApp exigem confirmação do número e autorização. A
              demonstração não envia mensagens.
            </p>
          </div>
        </section>
      )}
      {tab === 3 && (
        <section className="panel stack">
          <p className="kicker">Fórum · Conversa fictícia</p>
          <h2>Como vocês contaram para os irmãos?</h2>
          <blockquote>
            “Quero incluir minha filha nos preparativos. O que funcionou na casa de vocês?”
            <br />— Lua
          </blockquote>
          <blockquote>
            “Dei um caderno para o meu desenhar histórias para o bebê. Virou um momento nosso antes de dormir.”
            <br />— Sol
          </blockquote>
          <p>
            Na comunidade, as conversas são internas, com apelidos, denúncias e moderação. Para participar é
            preciso entrar e ter uma gestação ativa cadastrada.
          </p>
        </section>
      )}
    </div>
  );
}

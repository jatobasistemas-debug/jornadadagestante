'use client';
import { Palette } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ColorModePicker } from './color-mode-picker';

export function Appearance({ allowPalettes = true }: { allowPalettes?: boolean }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const [palette, setPalette] = useState('azul');
  useEffect(() => {
    setPalette(document.documentElement.dataset.palette || 'azul');
    const close = (e: Event) => {
      if (ref.current && !ref.current.contains(e.target as Node)) ref.current.open = false;
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('focusin', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('focusin', close);
    };
  }, []);
  return (
    <details
      className="appearance"
      ref={ref}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && ref.current) {
          ref.current.open = false;
          ref.current.querySelector('summary')?.focus();
        }
      }}
    >
      <summary aria-label="Ajustar aparência" title="Aparência">
        <Palette size={21} />
      </summary>
      <div className="appearance-menu">
        {allowPalettes && (
          <fieldset>
            <legend>Cor da Jornada</legend>
            {['azul', 'rosa', 'neutro'].map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={palette === p}
                onClick={() => {
                  document.documentElement.dataset.palette = p;
                  setPalette(p);
                  try {
                    localStorage.setItem('jornada-palette', p);
                  } catch {}
                }}
              >
                <i data-sample={p} />
                {p[0].toUpperCase() + p.slice(1)}
              </button>
            ))}
          </fieldset>
        )}
        <ColorModePicker />
      </div>
    </details>
  );
}

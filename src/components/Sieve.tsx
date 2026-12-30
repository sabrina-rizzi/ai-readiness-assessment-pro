import type { CSSProperties } from 'react';
import { LEVEL_NAME } from '../content';
import { LEVELS, type Level, type TraceStep } from '../domain/types';
import { useT } from '../i18n';

/** Distanza tra i fili: il primo setaccio è il più largo, l'ultimo piano è un vassoio chiuso. */
const GAP: Record<Level, number> = { prohibited: 30, high: 17, transparency: 9, minimal: 0 };
const GRAIN: Record<Level, number> = { prohibited: 17, high: 12.5, transparency: 8.5, minimal: 5 };

/** Una pepita, o un sasso se il progetto è vietato. Le forme sono disegnate con raggio 1. */
export function Nugget({ cx, cy, r, stone = false }: { cx: number; cy: number; r: number; stone?: boolean }) {
  return (
    <g className={stone ? 'nugget stone' : 'nugget'} transform={`translate(${cx} ${cy}) scale(${r})`}>
      <path className="body" d="M-.92 .12L-.62 -.6L.02 -.9L.7 -.62L.92 .1L.58 .78L-.25 .9L-.8 .62Z" />
      <path className="light" d="M-.62 -.6L.02 -.9L.24 -.3L-.36 -.02Z" />
      <path className="shade" d="M.92 .1L.58 .78L-.25 .9L.14 .3Z" />
    </g>
  );
}
const STAR = 'M0 -6L1.4 -1.4L6 0L1.4 1.4L0 6L-1.4 1.4L-6 0L-1.4 -1.4Z';

/** Il marchio: un setaccio visto dall'alto che, con il manico, forma una P. */
export function Logo() {
  return (
    <svg className="logo" viewBox="2 0 30 40" aria-hidden="true">
      <path className="rim" d="M5 14V37" />
      <path className="wires" d="M12 5V23M22 5V23M8 9H26M8 19H26" />
      <circle className="rim" cx="17" cy="14" r="12" />
      <g className="hop"><Nugget cx={17} cy={14} r={6.2} /></g>
    </svg>
  );
}

/** Quello che resta nel setaccio di un livello: più il rischio è alto, più il pezzo è grande. */
function Grain({ level }: { level: Level }) {
  return level === 'minimal'
    ? [62, 74, 86, 97, 110, 80, 92].map((x, i) => <Nugget key={x} cx={x} cy={i > 4 ? 35 : 43} r={GRAIN.minimal} />)
    : <Nugget cx={88} cy={46 - GRAIN[level]} r={GRAIN[level]} stone={level === 'prohibited'} />;
}

function Mesh({ level, caught, passing, shine }: { level: Level; caught: boolean; passing: Level | null; shine: boolean }) {
  const gap = GAP[level];
  const lines: string[] = [];
  if (gap > 0) {
    for (let x = gap; x < 128; x += gap) lines.push(`M${24 + x} 30L${4 + x * 1.3125} 58`);
    for (let y = gap / 2.4; y < 28; y += gap / 2.4) lines.push(`M${24 - (y / 28) * 20} ${30 + y}H${152 + (y / 28) * 20}`);
  }
  return (
    <svg className="mesh" viewBox="0 0 176 66" aria-hidden="true">
      <path className={gap ? 'frame' : 'frame tray'} d="M24 30H152L172 58H4Z" />
      <path className="wires" d={lines.join('')} />
      {caught && <g className="grain"><Grain level={level} /></g>}
      {passing && <g className="passing"><Grain level={passing} /></g>}
      {caught && shine && <path className="shine" d={STAR} transform="translate(116 24)" />}
      {caught && shine && <path className="shine" d={STAR} transform="translate(58 18) scale(0.65)" />}
    </svg>
  );
}

/** Il percorso del progetto nei quattro controlli. Senza trace mostra solo i livelli. La pepita brilla se conviene partire. */
export function Sieve({ trace, compact = false, shine = false }: { trace: TraceStep[] | null; compact?: boolean; shine?: boolean }) {
  const t = useT();
  const stop = trace?.find((s) => s.outcome === 'caught')?.level ?? null;
  return (
    <ol className={compact ? 'sieve compact' : 'sieve'}>
      {LEVELS.map((level, i) => {
        const step = trace?.[i];
        const caught = step?.outcome === 'caught';
        return (
          <li key={level} className={`layer ${level} ${step?.outcome ?? 'waiting'}`} style={{ '--i': i } as CSSProperties}>
            <Mesh key={`${stop}`} level={level} caught={caught} passing={step?.outcome === 'passed' ? stop : null} shine={shine} />
            <div>
              <h3>
                {t(LEVEL_NAME[level])}
                {caught && ' '}
                {caught && <span className="tag">{t('si ferma qui', 'stops here')}</span>}
              </h3>
              {step && step.outcome !== 'notReached' && <p>{t(step.reason)}</p>}
              {caught && !compact && (
                <p className="refs">
                  {step.sources.map((s) => <a key={s.label} href={s.url} target="_blank" rel="noreferrer">{s.label}</a>)}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

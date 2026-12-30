import { LEVEL_NAME } from '../content';
import { LEVELS, type Level, type TraceStep } from '../domain/types';
import { useT } from '../i18n';

/** Distanza tra i fili: il primo setaccio è il più largo, l'ultimo piano è un vassoio chiuso. */
const GAP: Record<Level, number> = { prohibited: 30, high: 17, transparency: 9, minimal: 0 };
const GRAIN: Record<Level, number> = { prohibited: 17, high: 12.5, transparency: 8.5, minimal: 5 };

function Mesh({ level, caught }: { level: Level; caught: boolean }) {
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
      {caught && (
        <g className="grain">
          {level === 'minimal'
            ? [62, 74, 86, 97, 110, 80, 92].map((x, i) => <circle key={x} cx={x} cy={i > 4 ? 35 : 43} r={GRAIN.minimal} />)
            : <circle cx="88" cy={46 - GRAIN[level]} r={GRAIN[level]} />}
        </g>
      )}
    </svg>
  );
}

/** Il percorso del progetto nei quattro controlli. Senza trace mostra solo i livelli. */
export function Sieve({ trace, compact = false }: { trace: TraceStep[] | null; compact?: boolean }) {
  const t = useT();
  return (
    <ol className={compact ? 'sieve compact' : 'sieve'}>
      {LEVELS.map((level, i) => {
        const step = trace?.[i];
        const caught = step?.outcome === 'caught';
        return (
          <li key={level} className={`layer ${level} ${step?.outcome ?? 'waiting'}`}>
            <Mesh key={caught ? 'on' : 'off'} level={level} caught={caught} />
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

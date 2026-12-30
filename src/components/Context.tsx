import { SECTORS, SIZES } from '../content';
import istat from '../data/istat2026.json';
import { tx, type Profile } from '../domain/types';
import { useT } from '../i18n';

const INDICATORS = [
  { key: 'ai', label: tx('Usano almeno una tecnologia AI', 'Use at least one AI technology') },
  { key: 'analytics', label: tx('Analizzano i propri dati', 'Analyse their data') },
  { key: 'software', label: tx('Usano ERP, CRM o business intelligence', 'Use ERP, CRM or business intelligence') },
  { key: 'ictTraining', label: tx('Hanno formato il personale sul digitale', 'Trained staff in digital skills') },
] as const;

/** Dati Istat di contesto: non entrano nei punteggi. */
export function Context({ profile }: { profile: Profile }) {
  const t = useT();
  const sector = profile.sector ?? 'all';
  const size = profile.size && profile.size !== '<10' ? profile.size : null;
  const columns = [
    ...(sector !== 'all' ? [{ name: t(SECTORS.find((s) => s.value === sector)!.label), data: istat.sectors[sector] }] : []),
    ...(size ? [{ name: `${t(SIZES.find((s) => s.value === size)!.label)} ${t('addetti', 'employees')}`, data: istat.sizes[size] }] : []),
    { name: t('Totale Italia', 'All of Italy'), data: istat.sectors.all },
  ];
  const format = (n: number) => `${t(n.toFixed(1).replace('.', ','), n.toFixed(1))}%`;

  return (
    <section>
      <h2>{t('Come si muovono le altre imprese', 'How other companies are doing')}</h2>
      <div className="scroll" tabIndex={0} role="region" aria-label={t('Tabella dati Istat', 'Istat data table')}>
        <table>
          <thead>
            <tr><th scope="col">{t('Imprese che nel 2026', 'Companies that in 2026')}</th>{columns.map((c) => <th scope="col" key={c.name}>{c.name}</th>)}</tr>
          </thead>
          <tbody>
            {INDICATORS.map(({ key, label }) => (
              <tr key={key}>
                <th scope="row">{t(label)}</th>
                {columns.map((c) => (
                  <td key={c.name}><span className="bar" style={{ inlineSize: `${c.data[key]}%` }} />{format(c.data[key])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="help">
        {t('Imprese italiane con almeno 10 addetti. È un contesto, non entra nel punteggio.', 'Italian companies with at least 10 employees. This is context and does not affect the score.')}{' '}
        {profile.size === '<10' && t('Istat non rileva le imprese più piccole.', 'Istat does not survey smaller companies.')}{' '}
        <a href={istat.url} target="_blank" rel="noreferrer">{istat.source}</a>
      </p>
    </section>
  );
}

import { useMemo, useState } from 'react';
import { EXAMPLES } from '../content';
import { classify } from '../domain/classify';
import { useT } from '../i18n';
import { Sieve } from './Sieve';

export function Home({ hasCases }: { hasCases: boolean }) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const example = EXAMPLES[index]!;
  const { trace } = useMemo(() => classify(example.useCase), [example]);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>{t('Non è tutto oro quel che è AI', 'All that’s AI is not gold')}</h1>
          <p className="lead">
            {t(
              'Passa al setaccio le tue idee e trova quelle che valgono. Con poche domande scopri che rischio hanno per l’AI Act, se conviene partire ora e che cosa fare nei prossimi 90 giorni.',
              'Sift your ideas and find the ones worth pursuing. A few questions tell you their AI Act risk, whether to start now, and what to do in the next 90 days.',
            )}
          </p>
          <div className="actions">
            <a className="button" href="#/nuovo">{t('Valuta un progetto', 'Assess a project')}</a>
            {hasCases && <a className="button quiet" href="#/progetti">{t('Vedi i tuoi progetti', 'See your projects')}</a>}
          </div>
        </div>
        <div className="demo">
          <fieldset className="demo-picker">
            <legend>{t('Klondike: scegli un’idea da setacciare', 'Klondike: pick an idea to sift')}</legend>
            {EXAMPLES.map((e, i) => (
              <label key={e.useCase.id}>
                <input type="radio" name="example" checked={i === index} onChange={() => setIndex(i)} />
                <span>{t(e.label)}</span>
              </label>
            ))}
          </fieldset>
          <div aria-live="polite"><Sieve key={index} trace={trace} /></div>
          <a className="textlink" href={`#/nuovo/${example.useCase.id}`}>{t('Parti da questo esempio', 'Start from this example')}</a>
        </div>
      </section>
      <section className="promises">
        <div>
          <h2>{t('Regole, non opinioni', 'Rules, not opinions')}</h2>
          <p>{t('Le stesse risposte danno sempre lo stesso esito, con l’articolo di legge da controllare.', 'The same answers always give the same outcome, with the article of law to check.')}</p>
        </div>
        <div>
          <h2>{t('Un piano da portare in riunione', 'A plan to take to the meeting')}</h2>
          <p>{t('Attività, responsabili e risultati attesi, da stampare o salvare in PDF.', 'Tasks, owners and expected results, ready to print or save as PDF.')}</p>
        </div>
        <div>
          <h2>{t('I dati restano a te', 'Your data stays with you')}</h2>
          <p>{t('Niente account e nessun invio: tutto viene calcolato e salvato nel tuo browser.', 'No account and nothing sent: everything is computed and saved in your browser.')}</p>
        </div>
      </section>
    </>
  );
}

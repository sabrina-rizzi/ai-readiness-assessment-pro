import { useEffect, useRef, useState } from 'react';
import { Home } from './components/Home';
import { Method } from './components/Method';
import { Portfolio } from './components/Portfolio';
import { ProfileForm } from './components/ProfileForm';
import { Report } from './components/Report';
import { Logo } from './components/Sieve';
import { Wizard } from './components/Wizard';
import { EXAMPLES, PRODUCT_NAME } from './content';
import { clearDraft, load, loadDraft, save, type AppState } from './domain/storage';
import type { UseCase } from './domain/types';
import { emptyUseCase } from './domain/useCase';
import { LangContext } from './i18n';

const currentRoute = () => window.location.hash.replace(/^#\/?/, '').split('/');
export const go = (path: string) => { window.location.hash = `#/${path}`; };

export function App() {
  const [state, setState] = useState<AppState>(load);
  const [route, setRoute] = useState(currentRoute);
  const [saved, setSaved] = useState(true);
  const main = useRef<HTMLElement>(null);
  const firstRender = useRef(true);
  const { lang } = state;
  const [page = '', id = ''] = route;

  useEffect(() => {
    const onChange = () => setRoute(currentRoute());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  useEffect(() => { setSaved(save(state)); }, [state]);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [page, id]);

  const it = lang === 'it';
  const saveCase = (useCase: UseCase) => {
    setState((s) => ({
      ...s,
      cases: s.cases.some((c) => c.id === useCase.id) ? s.cases.map((c) => (c.id === useCase.id ? useCase : c)) : [...s.cases, useCase],
    }));
    go(`progetto/${useCase.id}`);
  };
  const removeCase = (caseId: string) => {
    if (loadDraft(`modifica/${caseId}`)) clearDraft();
    setState((s) => ({ ...s, cases: s.cases.filter((c) => c.id !== caseId) }));
    go('progetti');
  };

  const selected = state.cases.find((c) => c.id === id);
  // Il titolo della pagina è anche il nome proposto per il file PDF.
  const reportName = page === 'progetto' ? selected?.name : undefined;
  useEffect(() => {
    document.title = reportName ? `${PRODUCT_NAME} - ${reportName}`
      : lang === 'it' ? `${PRODUCT_NAME} | Valuta i tuoi progetti AI` : `${PRODUCT_NAME} | Assess your AI projects`;
  }, [lang, reportName]);
  const template = EXAMPLES.find((e) => e.useCase.id === id);
  const portfolio = <Portfolio state={state} onReplace={setState} />;
  const view =
    page === '' ? <Home hasCases={state.cases.length > 0} />
    : page === 'nuovo' ? (
      <Wizard key={id || 'new'} slot={`nuovo/${id}`} profile={state.profile} onSave={saveCase}
        initial={template ? { ...template.useCase, id: crypto.randomUUID(), name: template.label[lang] } : emptyUseCase(crypto.randomUUID())} />
    )
    : page === 'modifica' && selected ? <Wizard key={id} slot={`modifica/${id}`} profile={state.profile} onSave={saveCase} initial={selected} />
    : page === 'progetto' && selected ? <Report useCase={selected} profile={state.profile} onRemove={() => removeCase(selected.id)} />
    : page === 'azienda' ? <ProfileForm profile={state.profile} onChange={(profile) => setState((s) => ({ ...s, profile }))} />
    : page === 'metodo' ? <Method />
    : portfolio;

  const nav: [string, string][] = [
    ['progetti', it ? 'Progetti' : 'Projects'],
    ['azienda', it ? 'La tua azienda' : 'Your company'],
    ['metodo', it ? 'Metodo' : 'Method'],
  ];

  return (
    <LangContext value={lang}>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>
        {it ? 'Vai al contenuto' : 'Skip to content'}
      </a>
      <header className="top">
        <a className="brand" href="#/"><Logo />{PRODUCT_NAME}</a>
        <nav aria-label={it ? 'Principale' : 'Main'}>
          {nav.map(([path, label]) => (
            <a key={path} href={`#/${path}`} aria-current={page === path ? 'page' : undefined}>{label}</a>
          ))}
        </nav>
        <button type="button" className="lang" lang={it ? 'en' : 'it'} onClick={() => setState((s) => ({ ...s, lang: it ? 'en' : 'it' }))}>
          {it ? 'English' : 'Italiano'}
        </button>
      </header>
      {!saved && (
        <p className="banner" role="alert">
          {it ? 'Il browser non permette di salvare. Esporta i dati prima di chiudere la pagina.' : 'Your browser is blocking storage. Export your data before closing the page.'}
        </p>
      )}
      <main id="main" ref={main} tabIndex={-1}>{view}</main>
      <footer className="foot">
        <p>
          {it
            ? 'Orientamento iniziale, non consulenza legale. Le risposte restano in questo browser.'
            : 'Initial guidance, not legal advice. Your answers stay in this browser.'}
        </p>
        <p>
          {it ? 'Progetto di' : 'A project by'} <a href="https://sabrina-rizzi.github.io/">Sabrina Rizzi</a>
        </p>
      </footer>
    </LangContext>
  );
}

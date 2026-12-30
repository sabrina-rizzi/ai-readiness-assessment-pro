import { annexIII, article, DATES, gdpr, law132 } from './sources';
import {
  tx, type Area, type Classification, type Level, type Obligation, type RedFlag, type Sector,
  type Source, type Text, type TraceStep, type UseCase,
} from './types';

const PROHIBITED: Record<RedFlag, { source: Source; reason: Text }> = {
  manipulation: {
    source: article(5, '(1)(a)-(b)'),
    reason: tx('manipola le persone o ne sfrutta le vulnerabilità causando un danno significativo', 'it manipulates people or exploits their vulnerabilities, causing significant harm'),
  },
  socialScoring: {
    source: article(5, '(1)(c)'),
    reason: tx('attribuisce un punteggio sociale che porta a trattamenti sfavorevoli ingiustificati', 'it assigns a social score that leads to unjustified unfavourable treatment'),
  },
  crimePrediction: {
    source: article(5, '(1)(d)'),
    reason: tx('prevede se una persona commetterà un reato basandosi solo sulla profilazione', 'it predicts whether a person will commit a crime based solely on profiling'),
  },
  faceScraping: {
    source: article(5, '(1)(e)'),
    reason: tx('raccoglie volti in modo indiscriminato da internet o telecamere', 'it scrapes faces indiscriminately from the internet or CCTV'),
  },
  emotionAtWork: {
    source: article(5, '(1)(f)'),
    reason: tx('deduce le emozioni di lavoratori o studenti senza motivi medici o di sicurezza', 'it infers the emotions of workers or students without medical or safety reasons'),
  },
  sensitiveBiometrics: {
    source: article(5, '(1)(g)'),
    reason: tx('deduce caratteristiche sensibili (come opinioni, religione, orientamento) da dati biometrici', 'it infers sensitive traits (such as opinions, religion, orientation) from biometric data'),
  },
  intimateContent: {
    source: article(5, '(1)(ba)-(bb)'),
    reason: tx('genera contenuti intimi di persone reali senza consenso, o materiale di abuso su minori', 'it generates intimate content of real people without consent, or child abuse material'),
  },
};

const HIGH_RISK: Record<Area, { source: Source; reason: Text }> = {
  hiring: { source: annexIII('4(a)'), reason: tx('selezione del personale', 'recruitment') },
  workers: { source: annexIII('4(b)'), reason: tx('gestione e valutazione dei lavoratori', 'management and evaluation of workers') },
  credit: { source: annexIII('5(b)'), reason: tx('affidabilità creditizia delle persone', 'creditworthiness of individuals') },
  insurance: { source: annexIII('5(c)'), reason: tx('rischio e prezzo di polizze vita e salute', 'risk and pricing of life and health insurance') },
  education: { source: annexIII('3'), reason: tx('istruzione e formazione', 'education and training') },
  publicServices: { source: annexIII('5(a)'), reason: tx('accesso a prestazioni pubbliche essenziali', 'access to essential public benefits') },
  emergency: { source: annexIII('5(d)'), reason: tx('chiamate di emergenza e triage', 'emergency calls and triage') },
  infrastructure: { source: annexIII('2'), reason: tx('sicurezza di infrastrutture critiche', 'safety of critical infrastructure') },
  biometricId: { source: annexIII('1(a)'), reason: tx('identificazione biometrica a distanza', 'remote biometric identification') },
  biometricCategories: { source: annexIII('1(b)'), reason: tx('categorizzazione biometrica', 'biometric categorisation') },
  emotion: { source: annexIII('1(c)'), reason: tx('riconoscimento delle emozioni', 'emotion recognition') },
  justice: { source: annexIII('6-8'), reason: tx('polizia, migrazione, giustizia o elezioni', 'law enforcement, migration, justice or elections') },
  productSafety: { source: article(6, '(1)'), reason: tx('componente di sicurezza di un prodotto regolamentato', 'safety component of a regulated product') },
};

const answered = <T extends string>(values: (T | 'none')[]): T[] => values.filter((v): v is T => v !== 'none');

const join = (parts: Text[]): Text => ({
  it: parts.map((p) => p.it).join('; '),
  en: parts.map((p) => p.en).join('; '),
});

/**
 * Classifica un caso d'uso con regole deterministiche: stesse risposte, stesso esito.
 * I quattro livelli si controllano dal più grave al meno grave, come setacci sempre più fitti.
 * È un orientamento iniziale, non un parere legale.
 */
export function classify(useCase: UseCase, sector: Sector | null = null): Classification {
  const flags = answered(useCase.redFlags);
  const areas = answered(useCase.areas);
  const exposure = answered(useCase.exposure);
  const annexAreas = areas.filter((a) => a !== 'productSafety');
  const isProvider = useCase.role === 'provider' || useCase.role === 'internal';
  const isDeployer = useCase.role === 'deployer' || useCase.role === 'internal';
  const biometric = areas.includes('emotion') || areas.includes('biometricCategories');

  // Art. 6(3): deroga possibile solo per compiti preparatori e mai in presenza di profilazione.
  const possibleExemption =
    annexAreas.length > 0 && !areas.includes('productSafety') &&
    useCase.decision === 'preparatory' && useCase.profiling === 'no';

  // Marcare i contenuti sintetici spetta al fornitore: per chi li usa soltanto non è un obbligo proprio.
  const transparencyReasons: { reason: Text; source: Source }[] = [];
  if (exposure.includes('chat')) {
    transparencyReasons.push({ reason: tx('dialoga direttamente con le persone', 'it interacts directly with people'), source: article(50, '(1)') });
  }
  if (exposure.includes('syntheticContent') && isProvider) {
    transparencyReasons.push({ reason: tx('genera contenuti sintetici e ne sei il fornitore', 'it generates synthetic content and you are its provider'), source: article(50, '(2)') });
  }
  if (exposure.includes('deepfake')) {
    transparencyReasons.push({ reason: tx('produce immagini, audio o video che sembrano autentici', 'it produces images, audio or video that look authentic'), source: article(50, '(4)') });
  }
  if (exposure.includes('publicInterestText')) {
    transparencyReasons.push({ reason: tx('pubblica testi di interesse pubblico senza revisione umana', 'it publishes public-interest text without human review'), source: article(50, '(4)') });
  }

  const level: Level = flags.length > 0 ? 'prohibited'
    : areas.length > 0 ? 'high'
    : transparencyReasons.length > 0 ? 'transparency'
    : 'minimal';

  return {
    level,
    possibleExemption: level === 'high' && possibleExemption,
    trace: buildTrace(),
    obligations: buildObligations(),
    toVerify: buildChecks(),
  };

  function buildTrace(): TraceStep[] {
    const highReason = join(areas.map((a) => HIGH_RISK[a].reason));
    const steps: { level: Level; caught: Text; sources: Source[]; passed: Text }[] = [
      {
        level: 'prohibited',
        caught: prefix(tx('È una pratica vietata: ', 'This is a prohibited practice: '), join(flags.map((f) => PROHIBITED[f].reason))),
        sources: flags.map((f) => PROHIBITED[f].source),
        passed: tx('Non hai indicato pratiche vietate.', 'You reported no prohibited practices.'),
      },
      {
        level: 'high',
        caught: possibleExemption
          ? prefix(tx('Ambito ad alto rischio, ma con un ruolo solo preparatorio: può valere la deroga. Ambito: ', 'High-risk area, but with a purely preparatory role: the exemption may apply. Area: '), highReason)
          : prefix(tx('Ambito ad alto rischio: ', 'High-risk area: '), highReason),
        sources: [...areas.map((a) => HIGH_RISK[a].source), ...(possibleExemption ? [article(6, '(3)')] : [])],
        passed: tx('Non rientra negli ambiti ad alto rischio.', 'It falls outside the high-risk areas.'),
      },
      {
        level: 'transparency',
        caught: prefix(tx('Le persone devono saperlo: ', 'People must be told: '), join(transparencyReasons.map((r) => r.reason))),
        sources: transparencyReasons.map((r) => r.source),
        passed: tx('Nessun obbligo specifico di trasparenza a tuo carico.', 'No specific transparency duty falls on you.'),
      },
      {
        level: 'minimal',
        caught: tx('Ha passato tutti i controlli: restano le regole generali.', 'It passed every check: only the general rules remain.'),
        sources: [article(4)],
        passed: tx('', ''),
      },
    ];
    const stop = steps.findIndex((s) => s.level === level);
    return steps.map((s, i) => ({
      level: s.level,
      outcome: i < stop ? 'passed' : i === stop ? 'caught' : 'notReached',
      reason: i < stop ? s.passed : i === stop ? s.caught : tx('Non serve arrivare fin qui.', 'No need to go this far.'),
      sources: i === stop ? unique(s.sources) : [],
    }));
  }

  function buildObligations(): Obligation[] {
    const list: Obligation[] = [];
    const add = (id: string, from: string, source: Source, title: Text, detail: Text) => list.push({ id, from, source, title, detail });

    if (level === 'prohibited') {
      const onlyIntimate = flags.every((f) => f === 'intimateContent');
      add('stop', onlyIntimate ? DATES.intimateContent : DATES.prohibitions, article(5),
        tx('Non avviare il progetto in questa forma', 'Do not start the project in this form'),
        tx('Il divieto è già in vigore. Ripensa lo scopo e fatti assistere da un legale prima di andare avanti.', 'The ban already applies. Rethink the purpose and get legal advice before going further.'));
      return list;
    }

    if (level === 'high') {
      const from = annexAreas.length > 0 ? DATES.highRiskAnnexIII : DATES.highRiskProducts;
      if (possibleExemption) {
        add('exemption', from, article(6, '(3)-(4)'),
          tx('Documenta perché non è ad alto rischio', 'Document why it is not high-risk'),
          isProvider
            ? tx('Come fornitore devi mettere per iscritto la valutazione e registrare il sistema nella banca dati UE.', 'As a provider you must write down the assessment and register the system in the EU database.')
            : tx('Chiedi al fornitore la valutazione scritta. Se non può darla, considera il sistema ad alto rischio.', 'Ask the provider for the written assessment. If they cannot supply it, treat the system as high-risk.'));
      }
      if (isDeployer) {
        add('oversight', from, article(26, '(1)-(2)'),
          tx('Affida il controllo a una persona competente', 'Assign oversight to a competent person'),
          tx('Deve avere formazione, tempo e autorità per correggere o fermare il sistema, usato secondo le istruzioni.', 'They need the training, time and authority to correct or stop the system, used according to its instructions.'));
        add('monitoring', from, article(26, '(4)-(6)'),
          tx('Controlla i dati in ingresso e conserva i log', 'Check input data and keep the logs'),
          tx('I log vanno tenuti per almeno sei mesi. I malfunzionamenti gravi vanno segnalati.', 'Logs must be kept for at least six months. Serious incidents must be reported.'));
        if (areas.includes('workers')) {
          add('workplace', from, article(26, '(7)'),
            tx('Informa i lavoratori e i loro rappresentanti', 'Inform workers and their representatives'),
            tx('Prima di usare il sistema sul luogo di lavoro.', 'Before using the system in the workplace.'));
        }
        if (annexAreas.length > 0) {
          add('informPeople', from, article(26, '(11)'),
            tx('Avvisa le persone coinvolte nelle decisioni', 'Tell the people affected by decisions'),
            tx('Devono sapere che un sistema ad alto rischio decide su di loro o aiuta a farlo.', 'They must know that a high-risk system makes, or helps to make, decisions about them.'));
        }
        if (areas.some((a) => a === 'credit' || a === 'insurance' || a === 'publicServices')) {
          add('fria', from, article(27),
            tx('Valuta l’impatto sui diritti fondamentali', 'Assess the impact on fundamental rights'),
            tx('Prima del primo utilizzo, comunicando il risultato all’autorità di vigilanza.', 'Before first use, notifying the market surveillance authority of the result.'));
        }
      }
      if (isProvider) {
        add('requirements', from, article(8, '-15'),
          tx('Costruisci il sistema secondo i requisiti', 'Build the system to the requirements'),
          tx('Gestione dei rischi, qualità dei dati, documentazione tecnica, log, supervisione umana, accuratezza e sicurezza.', 'Risk management, data quality, technical documentation, logs, human oversight, accuracy and security.'));
        add('conformity', from, article(16),
          tx('Completa la valutazione di conformità', 'Complete the conformity assessment'),
          tx('Con marcatura CE, dichiarazione UE e, quando previsto, registrazione nella banca dati europea.', 'Including CE marking, the EU declaration and, where required, registration in the EU database.'));
      }
    }

    if (exposure.includes('chat')) {
      add('chatNotice', DATES.transparency, article(50, '(1)'),
        tx('Fai sapere che si parla con un’AI', 'Let people know they are talking to an AI'),
        isProvider
          ? tx('L’avviso va progettato nel sistema e deve comparire al più tardi al primo contatto.', 'The notice must be designed into the system and appear at the first interaction at the latest.')
          : tx('L’obbligo è del fornitore: verifica che l’avviso ci sia e che compaia al primo contatto.', 'The duty falls on the provider: check that the notice exists and appears at the first interaction.'));
    }
    if (isProvider && exposure.some((e) => e !== 'chat')) {
      add('marking', DATES.transparency, article(50, '(2)'),
        tx('Marca i contenuti generati', 'Mark generated content'),
        tx('Testi, immagini, audio e video devono essere riconoscibili come artificiali da un software.', 'Text, images, audio and video must be machine-detectable as artificial.'));
    }
    if (biometric && isDeployer) {
      add('biometricNotice', DATES.transparency, article(50, '(3)'),
        tx('Informa le persone esposte al sistema', 'Inform the people exposed to the system'),
        tx('Vale per il riconoscimento delle emozioni e la categorizzazione biometrica.', 'This applies to emotion recognition and biometric categorisation.'));
    }
    if ((exposure.includes('deepfake') || exposure.includes('publicInterestText')) && useCase.role !== 'provider') {
      add('disclosure', DATES.transparency, article(50, '(4)'),
        tx('Dichiara che il contenuto è artificiale', 'Disclose that the content is artificial'),
        tx('Per i testi non serve se una persona li rivede e se ne assume la responsabilità editoriale.', 'For text, this is not needed if a person reviews it and takes editorial responsibility.'));
    }

    if (useCase.personalData === 'personal' || useCase.personalData === 'special') {
      add('gdprBasis', DATES.gdpr, gdpr(useCase.personalData === 'special' ? '6, 9, 13-14' : '6, 13-14'),
        tx('Definisci base giuridica e informativa', 'Define the legal basis and privacy notice'),
        useCase.personalData === 'special'
          ? tx('Per i dati sensibili serve anche una delle condizioni dell’art. 9.', 'Sensitive data also requires one of the conditions in Art. 9.')
          : tx('Stabilisci perché puoi usare quei dati e spiegalo agli interessati.', 'Establish why you may use that data and explain it to the people concerned.'));
      if (useCase.personalData === 'special' || level === 'high') {
        add('dpia', DATES.gdpr, gdpr('35'),
          tx('Verifica se serve una valutazione d’impatto', 'Check whether an impact assessment is needed'),
          tx('Con questi dati o in questo ambito è probabile. Coinvolgi chi segue la privacy.', 'With this data or in this area it is likely. Involve whoever handles privacy.'));
      }
      if (useCase.decision === 'decides') {
        add('automatedDecisions', DATES.gdpr, gdpr('22'),
          tx('Prevedi l’intervento di una persona', 'Provide for human intervention'),
          tx('Le decisioni solo automatizzate con effetti legali o simili sono ammesse in pochi casi.', 'Solely automated decisions with legal or similar effects are allowed only in a few cases.'));
      }
    }

    if (areas.includes('hiring') || areas.includes('workers')) {
      add('italianWork', DATES.law132, law132(11),
        tx('Informa i lavoratori secondo la legge italiana', 'Inform workers under Italian law'),
        tx('Nei casi e nei modi previsti dall’art. 1-bis del D.Lgs. 152/1997.', 'In the cases and ways set out in Art. 1-bis of Legislative Decree 152/1997.'));
    }
    if (sector === 'professional') {
      add('italianProfessions', DATES.law132, law132(13),
        tx('Spiega ai clienti quali sistemi AI usi', 'Tell clients which AI systems you use'),
        tx('Vale per le professioni intellettuali: l’AI può solo supportare il lavoro del professionista.', 'This applies to intellectual professions: AI may only support the professional’s work.'));
    }
    add('literacy', DATES.prohibitions, article(4),
      tx('Forma chi userà il sistema', 'Train the people who will use the system'),
      tx('Servono misure adatte al ruolo e al contesto; non è richiesto un livello minimo garantito.', 'Measures must fit the role and context; no guaranteed minimum level is required.'));
    return list;
  }

  function buildChecks(): Text[] {
    const checks: Text[] = [];
    if (level === 'high' && annexAreas.length > 0 && useCase.decision === 'preparatory' && useCase.profiling === 'unsure') {
      checks.push(tx('Il sistema profila le persone? Se non lo fa, può valere la deroga dell’art. 6(3).', 'Does the system profile people? If not, the Art. 6(3) exemption may apply.'));
    }
    if (level === 'high' && areas.includes('emotion') && (areas.includes('workers') || areas.includes('hiring') || areas.includes('education'))) {
      checks.push(tx('Riconosci emozioni al lavoro o a scuola? Senza motivi medici o di sicurezza è vietato.', 'Are you recognising emotions at work or school? Without medical or safety reasons it is prohibited.'));
    }
    if (areas.includes('justice')) {
      checks.push(tx('Questo ambito ha regole e divieti specifici che lo strumento non copre: serve uno specialista.', 'This area has specific rules and bans this tool does not cover: you need a specialist.'));
    }
    if (exposure.includes('syntheticContent') && useCase.role === 'deployer') {
      checks.push(tx('Chiedi al fornitore come marca i contenuti generati: è un suo obbligo, art. 50(2).', 'Ask the provider how generated content is marked: it is their duty under Art. 50(2).'));
    }
    if (useCase.role === 'deployer' && level === 'high') {
      checks.push(tx('Se modifichi molto il sistema o lo offri con il tuo marchio, puoi diventare fornitore (art. 25).', 'If you substantially modify the system or offer it under your brand, you may become a provider (Art. 25).'));
    }
    return checks;
  }
}

const prefix = (before: Text, after: Text): Text => ({ it: `${before.it}${after.it}.`, en: `${before.en}${after.en}.` });
const unique = (sources: Source[]): Source[] => [...new Map(sources.map((s) => [s.label, s])).values()];

# Pepita

**Non è tutto oro quel che è AI.** Pepita passa al setaccio i progetti AI di una piccola impresa, prima che ci investa. Rispondi a poche domande su un'idea concreta e ottieni il livello di rischio secondo l'AI Act, la priorità rispetto agli altri progetti e un piano a 90 giorni.

> *All that's AI is not gold. Sift an AI project before investing in it: AI Act risk level, priority and a 90-day plan. The app is available in Italian and English.*

![La pagina iniziale con i quattro setacci del rischio](docs/home.png)

## Il problema

Una piccola impresa che vuole usare l'AI raramente si chiede "quanto siamo maturi?". Si chiede: *questo progetto posso farlo? Conviene? Da dove comincio?*

La versione precedente (tag [`v2.1`](../../tree/v2.1), in Streamlit) rispondeva alla prima domanda con un punteggio. Questa risponde alle altre tre.

## Come funziona

1. **Rischio.** Il progetto passa quattro controlli, dal più grave al meno grave: pratiche vietate, alto rischio, trasparenza, rischio minimo. Il primo che trova qualcosa lo ferma e mostra l'articolo di legge.
2. **Priorità.** Beneficio atteso e facilità di avvio, tenendo conto di quanto è pronta l'azienda.
3. **Piano.** Attività, responsabili e risultati attesi per 90 giorni, più gli obblighi con le date di applicazione.

Il report si stampa o si salva in PDF.

## Scelte di progetto

| Scelta | Perché |
|---|---|
| **Regole al posto di un chatbot** | Su un tema legale servono risposte ripetibili, verificabili e testabili |
| **Tutto nel browser** | Nessun account, nessun server: le risposte non lasciano il dispositivo |
| **Dati Istat come contesto, non come voto** | La v2 confrontava con benchmark senza fonte. Istat misura l'adozione, non la maturità: usarla come punteggio sarebbe scorretto |
| **Pesi e soglie dichiarati** | Sono una scelta mia, non uno standard. Il report avvisa quando il risultato è vicino alla soglia |
| **Due risposte che bloccano** | Se i dati non ci sono o il lavoro va ripensato, il resto non può compensare |
| **Da Streamlit a React** | La demo andava in sleep e i dati passavano dal server, contrariamente a quanto dichiarato |

## Che cosa è cambiato dalla v2

- La governance debole ora genera sempre un'azione: prima un nome sbagliato nel codice la escludeva dalle raccomandazioni.
- La scala va davvero da 0 a 100: prima il minimo possibile era 17.
- Le sanzioni sono distinte per tipo di violazione: il 7% riguarda solo le pratiche vietate.
- Il nome: durante lo sviluppo la versione 3 si chiamava Vaglio. Resta solo nella chiave di salvataggio, per non perdere i progetti già inseriti.
- Le regole tengono conto del Regolamento (UE) 2026/1744, che ha modificato l'AI Act.
- Gli esempi sono dichiaratamente inventati e non citano aziende reali.

## Test

```bash
npm test
```

In [`evals/cases.json`](evals/cases.json) ci sono 24 casi di riferimento con l'esito atteso. Li ho scritti insieme alle regole: controllano che restino coerenti a ogni modifica, **non misurano l'accuratezza rispetto al giudizio di un giurista**. Una revisione esterna è il prossimo passo.

## Sicurezza

- Nessun server e nessun account: le risposte restano nel browser. La build include una Content Security Policy che blocca script esterni e connessioni in uscita.
- I file importati vengono controllati campo per campo, con un limite di dimensione.
- In CI le GitHub Actions sono bloccate al commit esatto e Dependabot propone gli aggiornamenti.

## Aggiornamento delle norme

Le regole non si aggiornano da sole: una lettura sbagliata della legge darebbe indicazioni errate su obblighi e sanzioni. Il controllo è umano, con tre aiuti:

- l'app mostra un avviso se l'ultima verifica ha più di tre mesi;
- ogni trimestre un [workflow](.github/workflows/verifica-norme.yml) apre una issue con le fonti da ricontrollare;
- la pagina Metodo elenca le novità già considerate e le prossime date.

Dopo ogni verifica si aggiornano regole, casi di riferimento, registro (`LAW_CHANGES`) e data (`RULES_CHECKED_ON`) in `src/domain/`. I casi sono in `evals/`.

## Avvio

Serve Node.js 22 o successivo.

```bash
npm install
npm run dev
```

`npm run build` crea in `dist/` un sito statico, pubblicabile su qualsiasi hosting.

Per rigenerare i dati Istat dalle [tavole ufficiali](https://www.istat.it/comunicato-stampa/imprese-e-ict-anno-2026/):

```bash
pip install -r scripts/requirements.txt
python scripts/build_istat.py Tavole-ICT-imprese_2026.xlsx
```

## Struttura

```
src/domain/      regole, priorità, piano e salvataggio (senza interfaccia)
src/content.ts   domande e testi in italiano e inglese
src/components/  interfaccia React
src/data/        dati Istat generati dallo script
evals/           casi di riferimento
scripts/         estrazione dei dati Istat in Python
```

## Commit

Il progetto segue [Conventional Commits](https://www.conventionalcommits.org/), con i messaggi in italiano: `fix(report): tiene unito il piano nel PDF`. Tipi e aree sono in [.gitmessage](.gitmessage). Per attivare il modello dopo aver clonato il progetto:

```bash
git config commit.template .gitmessage
```

## Limiti

- È un orientamento iniziale, non consulenza legale.
- Copre le situazioni più comuni per una PMI, non ogni eccezione.
- Non copre i modelli AI per finalità generali né le norme specifiche di sanità, finanza e pubblica sicurezza.

## Prossimi passi

- [ ] Descrizione libera del progetto, che compila il questionario e resta modificabile
- [ ] Domande sul report, con risposte basate solo sugli articoli citati
- [ ] Prova con 3-5 imprese e revisione dei casi da parte di un esperto

## Fonti

- [Regolamento (UE) 2024/1689 (AI Act)](https://eur-lex.europa.eu/eli/reg/2024/1689/oj), consultato nel [testo aggiornato](https://artificialintelligenceact.eu/ai-act-explorer/)
- [Regolamento (UE) 2026/1744](http://data.europa.eu/eli/reg/2026/1744/oj)
- [Legge 23 settembre 2025, n. 132](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2025-09-23;132)
- [Istat, Imprese e ICT, anno 2026](https://www.istat.it/comunicato-stampa/imprese-e-ict-anno-2026/)

---

Progetto di **Sabrina Rizzi** · [Sito](https://sabrina-rizzi.github.io/) · [LinkedIn](https://www.linkedin.com/in/sabrina-rizzi14)

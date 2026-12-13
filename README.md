# Ricettario

Applicazione in React per raccogliere le mie ricette e scegliere quelle da cucinare durante la settimana. Nella lista posso cercare una ricetta per titolo, filtrarla per categoria, ordinarla e sfogliarla a pagine; da qui la aggiungo alla settimana o la elimino. Ogni ricetta ha il suo dettaglio, dove posso modificarla, eliminarla, aggiungerla alla settimana e darle un voto da 1 a 5 stelle. Nell'intestazione vedo sempre quante ricette ho scelto per la settimana e quanti minuti servono in tutto. Ricette e categorie sono salvate su un backend (json-server), quindi restano anche ricaricando la pagina.

## Tecnologie

- React + TypeScript (Vite)
- React Router (pagine e indirizzi)
- Tailwind CSS
- clsx + tailwind-merge (funzione `cn`)
- json-server (backend finto che salva i dati in `db.json`)
- concurrently (avvia frontend e backend con un solo comando)
- lucide, lucide-react e morphicons (icone)
- auto-skeleton-react (scheletro mentre i dati caricano)

## Come avviarlo

1. Controlla che nella cartella principale ci sia il file `.env` con l'indirizzo del backend:

```
VITE_BACKEND_URL=http://localhost:3000
```

2. Installa le dipendenze e avvia:

```bash
npm install
npm run dev
```

`npm run dev` avvia insieme il frontend (React) e il backend (json-server sulla porta 3000). Poi apri l'indirizzo che compare nel terminale (di solito http://localhost:5173).

Per provare i messaggi di errore con il server spento si possono avviare le due parti in due terminali separati: `npm run dev:front` (solo il sito) e `npm run dev:back` (solo il server), e poi spegnere solo il secondo.

## Le pagine

Ogni pagina ha un suo indirizzo:
- **Le mie ricette** (`/`): la lista con ricerca, ordinamento, filtro per categoria, podio delle più votate e pagine
- **Nuova ricetta** (`/recipe/new`): il form per aggiungere una ricetta
- **Dettaglio** (`/recipe/:id`): la ricetta con tempo, persone e difficoltà, le stelle del voto, il bottone della settimana, il cestino e sotto il form per modificarla
- **Non trovato**: compare sia per un indirizzo che non esiste (es. `/ciao`) sia per una ricetta che non esiste (es. `/recipe/999`, «Ricetta non trovata»)

## Funzionalità

### Base
- Lista delle ricette dal backend (`GET`), con lo **scheletro** mentre caricano
- Per ogni ricetta: categoria, titolo, fogliolina se è **vegetariana**, minuti, persone e **difficoltà** colorata (facile gialla, media arancione, difficile rossa)
- **Settimana**: con il **+** aggiungo una ricetta, con il **−** la tolgo; nella lista si vede quali ci sono già (il − è verde)
- **Intestazione** su tutte le pagine: «3 ricette · 125 min» (con 1 scrive «ricetta»)
- **Dettaglio** della ricetta cliccando il titolo, con lo scheletro mentre carica
- **Un solo form** per aggiungere (`POST`) e modificare (`PUT`) una ricetta:
  - titolo obbligatorio; minuti e persone numeri maggiori di 0
  - gli errori compaiono dopo il primo invio e spariscono mentre correggo
  - difficoltà con tre bottoni colorati e casella «Vegetariana»
  - «Annulla modifiche» rimette i valori salvati
- **Elimina** (`DELETE`) dal dettaglio: la ricetta esce anche dalla settimana e torno alla lista
- Mentre aspettano il server i bottoni mostrano la **rotellina** e si bloccano, così non si possono premere due volte
- Pagine **«non trovato»** per gli indirizzi e le ricette che non esistono

### Medio
- **Ricerca per titolo** fatta dal server (`_where` con `contains`): parte da sola mentre scrivo (dopo 300 millisecondi, con il debounce) o premendo Invio; mentre arrivano i risultati gira una rotellina accanto al titolo e la lista di prima resta
- La ricerca sta nell'indirizzo (`?search=...`): ricaricando la ritrovo nel campo e nei risultati
- **Categoria** della ricetta, scelta nel form da una **tendina** (obbligatoria), e mostrata nella lista e nel dettaglio con un **badge** con l'icona (panino, zuppa, coscia, carota, fetta di torta)
- **Messaggi di errore** quando il server non risponde:
  - lista e dettaglio: riquadro rosso con **«Riprova»**
  - salvataggio, eliminazione: messaggio vicino al bottone che ho cliccato; il form tiene quello che ho scritto, così posso riprovare
- Se modifico i minuti di una ricetta che è nella settimana, il totale nell'intestazione si **aggiorna** (`updateInWeek`)
- Caricamento, errore e ricette della lista sono in **un solo stato** (`listState`)
- Lista vuota con due messaggi diversi: «Nessuna ricetta con «…» nel titolo» oppure «Non ci sono ricette»

### Pro
- La **settimana resta ricaricando** la pagina (`localStorage`)
- **Ordinamento** dalla tendina: titolo A → Z / Z → A, minuti ↑ / ↓ (`_sort`)
- **Pagine da 10 ricette** con «Precedente», «Pagina 1 di 2» e «Successiva» (`_page` e `_per_page`); cambiando ricerca, categoria o ordinamento torno alla pagina 1
- **Filtro per categoria** con le **pillole** («Tutte», «Antipasti», «Primi»…): quella scelta è verde piena
- Ricerca, categoria, ordinamento e pagina stanno nell'**indirizzo**, ma solo quando sono diversi dal normale: la home semplice resta `localhost:5173/`
- **Eliminazione immediata** dalla lista: la ricetta sparisce subito; se il server risponde con un errore **torna al suo posto** e compare il messaggio. Dopo l'eliminazione la pagina viene richiesta di nuovo, così restano sempre 10 ricette
- La lista vuota dice anche la categoria: «Nessuna ricetta nella categoria Dolci»
- **Il tema chiaro e scuro** nell'intestazione c'è un **interruttore** con il sole e la luna: il pallino bianco scivola sopra il tema scelto
- Il tema scelto resta ricaricando la pagina (`localStorage`)
- Come nel progetto dell'anno scorso, il tema si segna sull'`<html>` con `data-theme`; tutti i colori hanno la loro versione scura con le classi `dark:`

## La mia idea: voto, podio

Oltre a quello che chiedeva la consegna ho aggiunto queste cose:

### Il voto con le stelle
- Nel dettaglio ci sono **5 stelle**: cliccandone una do il voto alla ricetta (si salva sul backend con `PUT`), cliccandone un'altra lo cambio, e cliccando di nuovo la stella del voto che c'è già lo tolgo
- Ho scelto le stelle invece di un voto da 1 a 10 perché tutti le riconoscono, e per una ricetta 5 livelli bastano
- Nella lista le ricette votate mostrano **★ 4/5** prima dei bottoni; quelle non votate niente
- Votare non cancella quello che sto scrivendo nel form di modifica: il voto ha uno stato suo

### Il podio delle più votate
- Sopra la lista c'è il podio **«🏆 Le più votate»** con le 3 ricette con il voto più alto: la 1ª al centro e più in alto, la 2ª a sinistra, la 3ª a destra, con medaglie e gradini oro, argento e bronzo
- Cliccando una ricetta del podio si apre il suo dettaglio
- I posti ancora vuoti hanno la medaglia sbiadita, «Nessun voto» e il gradino grigio: diventa colorato quando una ricetta lo conquista
- **Un podio per ogni categoria**: scegliendo «Primi» vedo i tre primi migliori («Le più votate · Primi»)
- Il podio non compare mentre cerco e quando il server non risponde
- **Spareggio**: a parità di voto vince la ricetta con meno minuti; a parità anche di minuti, l'ordine del titolo (`_sort=-rating,minutes,title`)

### Il controllo dei titoli doppi
- Nel form non si può salvare una ricetta con lo stesso titolo di un'altra («Esiste già una ricetta con questo titolo»), confrontando in minuscolo e senza spazi ai lati; quando modifico, la ricetta stessa non conta
- L'ho aggiunto per non avere due ricette uguali nella lista, nella settimana e nel podio (non si capirebbe quale è quale), come avevo fatto nella Watchlist. Così anche lo spareggio del podio è sempre deciso

## Note

- La **settimana** sta in un **context** (`WeekContext`), perché la usano parti lontane dell'app: l'intestazione, la lista e il dettaglio. Il `WeekProvider` sta fuori dal router, quindi cambiando pagina la settimana non si perde. Dentro ci sono le **ricette intere** e non solo gli id, così l'intestazione può sommare i minuti su qualsiasi pagina.
- Nel context ci sono le funzioni `addToWeek`, `removeFromWeek` e `updateInWeek` invece di `setWeek`, così la regola «la stessa ricetta non entra due volte» è scritta in un posto solo.
- Il **form** è uno solo (`RecipeForm`) e non parla con il server: passa i dati alla pagina con `onSubmit`, e la pagina fa la `POST` o la `PUT`. Lo stato del form è **uno solo**, con valori, errori, `submitted` e `isSubmitting`.
- Il **dettaglio** è un componente a parte (`RecipeDetail`), così lo uso due volte: con la ricetta vera e con una finta dentro lo scheletro.
- La lista ha **un solo `useEffect`** che cerca, con l'attesa di 300 millisecondi per tutto (ricerca, categoria, ordinamento e pagina): con due `useEffect` all'apertura la lista verrebbe chiesta due volte.
- Nelle ricette c'è solo il **`categoryId`**: il nome della categoria lo prendo dall'elenco `categories` con `find`.
- Gli `id` sono stringhe: quelli delle ricette nuove li crea il backend.
- In `vite.config.ts` il `db.json` è ignorato, altrimenti a ogni salvataggio Vite ricaricherebbe la pagina.
- Nella `RecipePage` VS Code mostra due avvisi sullo `useEffect` con `[id]`: vorrebbe `loadRecipe` tra le dipendenze, e segnala i `set` fatti subito dentro l'effect. Li ho lasciati apposta: voglio ricaricare la ricetta solo quando cambia l'`id`, e con `loadRecipe` tra le dipendenze lo `useEffect` ripartirebbe a ogni disegno. Non sono errori: l'app funziona e `npm run build` passa.

## Struttura

```
.env                       # indirizzo del backend
db.json                    # i dati salvati dal backend: ricette e categorie
public/
└── favicon.svg            # l'icona della scheda (book-open-text di lucide, in verde)
src/
├── components/
│   ├── Button.tsx         # bottone riutilizzabile (primary / secondary / tertiary / danger, anche solo icona)
│   ├── CategoryBadge.tsx  # il badge della categoria con l'icona (anche le pillole del filtro)
│   ├── Input.tsx          # campo di testo con gli errori sotto
│   ├── RecipeDetail.tsx   # il dettaglio di una ricetta (stelle, settimana, cestino)
│   ├── RecipeForm.tsx     # form unico per aggiungere o modificare una ricetta
│   └── RecipeRow.tsx      # una ricetta nella lista (voto, + / − e cestino)
├── context/
│   └── WeekContext.tsx    # la settimana: le ricette scelte, salvate nel localStorage
├── layouts/
│   └── MainLayout.tsx     # la cornice di tutte le pagine: intestazione con la settimana e il tema
├── pages/
│   ├── HomePage.tsx       # la lista con ricerca, ordinamento, filtro, podio e pagine
│   ├── NewRecipePage.tsx  # nuova ricetta
│   ├── NotFoundPage.tsx   # pagina o ricetta non trovata
│   └── RecipePage.tsx     # dettaglio, voto e modifica di una ricetta
├── utils/
│   ├── cn.ts              # unisce le classi di Tailwind
│   └── env.ts             # legge l'indirizzo del backend dal .env
├── index.css              # Tailwind e la regola del tema scuro
├── types.ts               # i tipi Recipe e Category
└── main.tsx               # le pagine e i loro indirizzi (router) e il WeekProvider
```
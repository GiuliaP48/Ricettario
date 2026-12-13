import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ChevronDown, ChevronLeft, ChevronRight, Loader2, Plus, RotateCw, Search, Star, Trophy } from "lucide-react";
import { AutoSkeleton } from "auto-skeleton-react";
import type { Category, Recipe } from "../types";
import { env } from "../utils/env";
import Button from "../components/Button";
import Input from "../components/Input";
import RecipeRow from "../components/RecipeRow";
import { useWeek } from "../context/WeekContext";
import CategoryBadge from "../components/CategoryBadge";
import { cn } from "../utils/cn";

const HomePage = () => {
    // un solo stato per la lista: se sta caricando, se c'è stato un errore, le ricette arrivate dal backend e quante pagine ci sono
    const [listState, setListState] = useState({
        loading: true, // true mentre aspetto la risposta del server
        error: false, // true se il server non risponde (per esempio json-server spento)
        recipes: [] as Recipe[], // le ricette di questa pagina arrivate dal backend
        pages: 1, // quante pagine ci sono in tutto: parte da 1, poi me lo dice il server
    });
    // categories --> per mostrare il nome della categoria in ogni riga e per il filtro
    const [categories, setCategories] = useState<Category[]>([]);
    // errorMessage --> il messaggio da mostrare se un'eliminazione non riesce (vuoto = nessun messaggio)
    const [errorMessage, setErrorMessage] = useState("");
    // podium --> le 3 ricette con il voto più alto (vuoto se nessuna ricetta ha un voto)
    const [podium, setPodium] = useState<Recipe[]>([]);
    // podiumLoading --> true finché il podio non è arrivato la prima volta (intanto mostro lo scheletro)
    const [podiumLoading, setPodiumLoading] = useState(true);

    // useSearchParams --> lo uso per non perdere ricerca, filtro, ordinamento e pagina quando ricarico la pagina o copio il link
    const [searchParams, setSearchParams] = useSearchParams();
    const [searchText, setSearchText] = useState(searchParams.get('search') || "");
    // categoryId --> la categoria scelta nel filtro: la prendo dall'indirizzo se c'è (vuoto = tutte)
    const [categoryId, setCategoryId] = useState(searchParams.get('category') || "");
    // sort --> come ordino: lo prendo dall'indirizzo se c'è (altrimenti per titolo, dalla A alla Z)
    const [sort, setSort] = useState(searchParams.get('sort') || "title");
    // page --> la pagina che sto guardando: la prendo dall'indirizzo se c'è (altrimenti la 1)
    const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
    const debounce = useRef<ReturnType<typeof setTimeout>>(undefined);

    // la settimana e le funzioni per cambiarla, prese dal context
    const { week, addToWeek, removeFromWeek } = useWeek();

    // ricerca: salvo tutto nell'indirizzo e chiedo al backend la pagina di ricette giusta
    function searchRecipes(e?: React.SubmitEvent<HTMLFormElement>) {
        e?.preventDefault(); // la pagina non si ricarica
        const text = searchText.trim();

        // params --> quello che scrivo nell'indirizzo: metto ogni parte solo se non è quella di partenza
        const params: { search?: string; category?: string; sort?: string; page?: string } = {};
        if (text) params.search = text;
        if (categoryId) params.category = categoryId;
        if (sort !== "title") params.sort = sort;
        if (page > 1) params.page = String(page);
        setSearchParams(params);

        // inizio a caricare (le ricette di prima restano finché non arrivano quelle nuove)
        setListState(prev => ({ ...prev, loading: true, error: false }));

        // where --> le ricette che contengono il testo nel titolo (con il testo vuoto le trova tutte)
        // se ho scelto una categoria, aggiungo anche: categoryId uguale (eq) a quella scelta
        const where = categoryId
            ? { title: { contains: text }, categoryId: { eq: categoryId } }
            : { title: { contains: text } };

        // _sort l'ordinamento, _page la pagina che voglio e _per_page quante ricette ogni pagina
        fetch(`${env.backendUrl}/recipes?_where=${JSON.stringify(where)}&_sort=${sort}&_page=${page}&_per_page=10`)
            .then(res => res.json())
            // con _page il server risponde con un oggetto: dentro, data.data è la lista delle ricette e data.pages quante pagine ci sono
            .then(data => {
                // la pagina che ho chiesto non esiste più: torno quindi all'ultima pagina che esiste (con il giusto indirizzo)
                if (data.pages > 0 && page > data.pages) {
                    setPage(data.pages);
                    return;
                }
                setListState({ loading: false, error: false, recipes: data.data, pages: data.pages });
            })
            // .catch --> se il server non risponde: mostro il messaggio con «Riprova» e nascondo i bottoni delle pagine (precedente/successiva)
            .catch(() => {
                setListState({ loading: false, error: true, recipes: [], pages: 1 });
            })
    }

    // eliminazione immediata: tolgo subito la ricetta dalla lista, poi lo dico al server: se il server risponde con un errore, la ricetta torna al suo posto
    function onDeleteRecipe(id: string) {
        setErrorMessage("");
        // la lista com'era prima di eliminare
        const previousRecipes = listState.recipes;
        // filter --> tolgo subito la ricetta dalla lista, senza aspettare il server
        setListState(prev => ({ ...prev, recipes: prev.recipes.filter(r => r.id !== id) }));

        fetch(`${env.backendUrl}/recipes/${id}`, { method: 'DELETE' })
            .then(res => {
                // res.ok --> false se il server ha risposto con un errore (per esempio 404 o 500): vado al .catch
                if (!res.ok) throw new Error();
                // il server l'ha eliminata davvero: la tolgo anche dalla settimana
                removeFromWeek(id);
                // richiedo la pagina al server: così la ricetta della pagina dopo "sale" e restano sempre 10 in una pagina
                searchRecipes();
                loadPodium();
            })
            // se non riesce: rimetto la lista com'era (la ricetta torna al suo posto) e mostro il messaggio
            .catch(() => {
                setListState(prev => ({ ...prev, recipes: previousRecipes }));
                setErrorMessage("Non è stato possibile eliminare la ricetta. Controlla che il server sia acceso e riprova.");
            })
    }

    // carico le categorie: all'apertura della pagina e quando clicco «Riprova»
    function loadCategories() {
        fetch(env.backendUrl + '/categories')
            .then(res => res.json())
            .then(data => setCategories(data))
            // se il server non risponde il messaggio con «Riprova» c'è già (quello della lista): qui non faccio niente
            .catch(() => { })
    }

    // podio: chiedo al server le 3 ricette con il voto più alto
    function loadPodium() {
        // where --> solo le ricette che hanno un voto (vot maggiore o uguale (gte) a 1)
        // se ho scelto una categoria, solo quelle di quella categoria: un podio per ogni categoria
        const where = categoryId
            ? { rating: { gte: 1 }, categoryId: { eq: categoryId } }
            : { rating: { gte: 1 } };
        // _sort --> prima il voto più alto: a parità di voto, meno minuti; a parità di minuti, in ordine di titolo
        //_page e _per_page --> solo le prime 3 vanno nel podio
        fetch(`${env.backendUrl}/recipes?_where=${JSON.stringify(where)}&_sort=-rating,minutes,title&_page=1&_per_page=3`)
            .then(res => res.json())
            // il podio è arrivato, tolgo lo scheletro
            .then(data => {
                setPodium(data.data);
                setPodiumLoading(false);
            })
            // se il server non risponde il messaggio con «Riprova» c'è già (quello della lista): qui tolgo solo lo scheletro del podio
            .catch(() => {
                setPodiumLoading(false);
            })
    }

    // [] --> titolo della scheda e categorie: una volta sola, quando si apre la pagina
    useEffect(() => {
        document.title = "Ricettario";
        loadCategories();
    }, [])

    // [categoryId] --> il podio della categoria scelta: all'apertura e ogni volta che cambio categoria
    useEffect(() => {
        loadPodium();
    }, [categoryId])

    // ogni volta che cambia la ricerca, la categoria, l'ordinamento o la pagina (e all'apertura): dopo 300 millisecondi ricarico la lista delle ricette
    useEffect(() => {
        clearTimeout(debounce.current);
        debounce.current = setTimeout(() => {
            searchRecipes()
        }, 300)
    }, [searchText, categoryId, sort, page])

    // podio: altezza e colore del gradino, e medaglia, in ordine di posizione (1°, 2°, 3°)
    const stepHeight = ["h-20", "h-14", "h-10"];
    const stepColor = [
        "bg-yellow-200 text-yellow-800 dark:bg-yellow-600/50 dark:text-yellow-100", 
        "bg-stone-200 text-stone-600 dark:bg-stone-600 dark:text-stone-200", 
        "bg-orange-200 text-orange-800 dark:bg-orange-900/60 dark:text-orange-200"
    ];
    const medals = ['🥇', '🥈', '🥉'];

    return (
        <div>
            {/* titolo, rotellina mentre cerca e bottone per aggiungere una ricetta */}
            <div className="flex items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-3">
                    <h1 className="font-bold text-4xl">Le mie ricette</h1>
                    {/* la rotellina compare solo se sto cercando e ho già una lista da mostrare */}
                    {listState.loading && !!listState.recipes.length && <Loader2 className="animate-spin text-stone-400" />}
                </div>

                {/* Link --> mi porta alla pagina "Nuova ricetta" */}
                <Link to={'/recipe/new'}>
                    <Button variant="primary">
                        <Plus /> Nuova ricetta
                    </Button>
                </Link>
            </div>
            
            {/* quando cambio ricerca, categoria o ordinamento torno alla pagina 1 */}
            {/* sopra: ricerca e tendina dell'ordinamento, una accanto all'altra */}
            <div className="flex gap-3 mb-4">
                {/* ricerca: cerca mentre scrivo (debounce), anche premendo Invio */}
                <form onSubmit={searchRecipes} className="relative flex-1">
                    <Input className="pl-12" placeholder="Cerca per titolo..." value={searchText} onChange={(valore) => { setSearchText(valore); setPage(1); }} />
                    <Search className="size-5 opacity-60 absolute left-4 top-1/2 -translate-y-1/2" />
                </form>

                {/* ordinamento: il value è quello che mando al server per ordinare */}
                <div className="relative w-44">
                    <select
                        value={sort}
                        onChange={(e) => { setSort(e.target.value); setPage(1); }}
                        className="appearance-none bg-stone-200/60 rounded-lg w-full py-2 px-4 cursor-pointer dark:bg-stone-700"
                    >
                        <option value="title">Titolo A → Z</option>
                        <option value="-title">Titolo Z → A</option>
                        <option value="minutes">Minuti ↑</option>
                        <option value="-minutes">Minuti ↓</option>
                    </select>
                    <ChevronDown className="size-5 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-stone-500 dark:text-stone-400" />
                </div>
            </div>

            {/* sotto: filtro per categoria: quella scelta è verde piena */}
            <div className="flex flex-wrap gap-2 mb-6">
                {/* «Tutte» --> categoryId vuoto: nessun filtro */}
                <button type="button" className="cursor-pointer" onClick={() => { setCategoryId(""); setPage(1); }}>
                    <CategoryBadge name="Tutte" selected={!categoryId} className="text-sm px-3 py-1" />
                </button>
                {/* cliccando la categoria diventa quella scelta (setCategoryId) e torno alla pagina 1 */}
                {categories.map(category =>
                    <button key={category.id} type="button" className="cursor-pointer" onClick={() => { setCategoryId(category.id); setPage(1); }}>
                        <CategoryBadge name={category.name} selected={categoryId === category.id} className="text-sm px-3 py-1" />
                    </button>
                )}
            </div>

            {/* podio: della categoria scelta (o di tutte); non c'è mentre cerco o se il server non risponde */}
            {!listState.error && !searchText.trim() &&
                <div className="rounded-xl border border-stone-200 bg-white p-6 mb-6 dark:border-stone-700 dark:bg-stone-800">
                    <h2 className="flex items-center gap-2 font-bold text-xl mb-4">
                        <Trophy className="size-5 text-yellow-500" /> Le più votate
                        {/* se ho scelto una categoria, aggiungo il suo nome al titoletto*/}
                        {categoryId && ` · ${categories.find(c => c.id === categoryId)?.name}`}
                    </h2>
                    {/* scheletro finché il podio non arriva */}
                    <AutoSkeleton loading={podiumLoading}>
                        {/* items-end --> i gradini hanno altezze diverse e sono allineati in basso, come un podio vero */}
                        <div className="flex items-end gap-3">
                            {/* [1, 0, 2] --> l'ordine in cui mostro le posizioni: prima la 2ª, poi la 1ª, poi la 3ª */}
                            {[1, 0, 2].map(i =>
                                <div key={i} className="w-1/3 flex flex-col items-center text-center">
                                    {/* sopra il gradino: medaglia, titolo e voto */}
                                    {podium[i]
                                        // c'è una ricetta in questa posizione: cliccandola si apre il dettaglio
                                        ? <Link to={`/recipe/${podium[i].id}`} className="flex flex-col items-center gap-1 mb-2">
                                            <span className="text-4xl">{medals[i]}</span>
                                            <span className="font-bold hover:underline">{podium[i].title}</span>
                                            <span className="flex items-center gap-1 text-sm font-semibold text-stone-500 dark:text-stone-400">
                                                <Star className="size-4 fill-yellow-400 text-yellow-400" /> {podium[i].rating}/5
                                            </span>
                                        </Link>
                                        // posizione ancora vuota: medaglia sbiadita, — e Nessun voto
                                        : <div className="flex flex-col items-center gap-1 mb-2">
                                            <span className="text-4xl opacity-30 grayscale">{medals[i]}</span>
                                            <span className="font-bold text-stone-400 dark:text-stone-500">—</span>
                                            <span className="text-sm text-stone-400 dark:text-stone-500">Nessun voto</span>
                                        </div>}
                                    {/* il gradino: colorato se c'è una ricetta, grigio chiaro se il posto è vuoto */}
                                    <div className={cn("w-full rounded-t-xl flex items-center justify-center text-2xl font-bold", podium[i] ? stepColor[i] : "bg-stone-100 text-stone-300 dark:bg-stone-700 dark:text-stone-500", stepHeight[i])}>
                                        {i + 1}
                                    </div>
                                </div>
                            )}
                        </div>
                    </AutoSkeleton>
                </div>}

            {/* messaggio se un'eliminazione non è riuscita */}
            {errorMessage && <p className="rounded-xl border border-red-200 bg-red-50 p-4 mb-6 text-center text-red-700 dark:border-red-900 dark:bg-red-900/30 dark:text-red-300">{errorMessage}</p>}

            {/* lista */}
            <div className="flex flex-col gap-3">
                {/* 1. scheletro solo se sto caricando E non ho ancora nessuna ricetta */}
                {listState.loading && !listState.recipes.length ? <AutoSkeleton loading>
                    <div className="flex flex-col gap-3">
                        {/* 6 ricette finte con map --> ripeto la stessa riga 6 volte */}
                        {[1, 2, 3, 4, 5, 6].map(n =>
                            <RecipeRow key={n} recipe={{ id: "", title: "", minutes: 0, servings: 0, difficulty: 'facile', vegetarian: false, categoryId: "" }} onDelete={() => { }} />
                        )}
                    </div>
                </AutoSkeleton>
                    // 2. il server non risponde: messaggio con «Riprova»
                    : listState.error ?
                        <div className="rounded-xl border border-red-200 bg-red-50 p-6 flex flex-col items-center gap-3 text-center dark:border-red-900 dark:bg-red-900/30">
                            <p className="font-semibold text-red-700 dark:text-red-300">Non riesco a caricare le ricette</p>
                            <p className="text-sm text-red-600 dark:text-red-400">Controlla che il server sia acceso e riprova.</p>
                            {/* Riprova --> rifaccio la stessa ricerca e ricarico le categorie e il podio */}
                            <Button variant="danger" onClick={() => { searchRecipes(); loadCategories(); loadPodium(); }}>
                                <RotateCw className="size-4" /> Riprova
                            </Button>
                        </div>
                        // 3. lista vuota
                        : !listState.recipes.length ?
                            <p className="text-stone-500 text-center italic dark:text-stone-400">
                                {/* il messaggio dice cosa ho cercato: testo e categoria, solo il testo, solo la categoria, oppure niente */}
                                {searchText.trim() && categoryId ? `Nessuna ricetta con «${searchText.trim()}» nel titolo nella categoria ${categories.find(c => c.id === categoryId)?.name}`
                                    : searchText.trim() ? `Nessuna ricetta con «${searchText.trim()}» nel titolo`
                                        : categoryId ? `Nessuna ricetta nella categoria ${categories.find(c => c.id === categoryId)?.name}`
                                            : 'Non ci sono ricette'}
                            </p>
                            // 4. altrimenti le ricette
                            : listState.recipes.map(recipe =>
                                <RecipeRow
                                    key={recipe.id}
                                    recipe={recipe}
                                    categoryName={categories.find(c => c.id === recipe.categoryId)?.name}
                                    // some --> true se nella settimana c'è una ricetta con lo stesso id
                                    inWeek={week.some(r => r.id === recipe.id)}
                                    onAdd={() => addToWeek(recipe)}
                                    onRemove={() => removeFromWeek(recipe.id)}
                                    // cestino --> elimino questa ricetta
                                    onDelete={() => onDeleteRecipe(recipe.id)}
                                />
                            )}
            </div>

            {/* pagine: compaiono solo se ce n'è più di una (e il server ha risposto) */}
            {listState.pages > 1 && !listState.error &&
                <div className="flex items-center justify-center gap-4 mt-6">
                    {/* disattivato sulla prima pagina: non c'è una pagina prima */}
                    <Button variant="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>
                        <ChevronLeft className="size-5" /> Precedente
                    </Button>
                    <span className="text-stone-500 dark:text-stone-400">Pagina {page} di {listState.pages}</span>
                    {/* disattivato sull'ultima pagina: non c'è una pagina dopo */}
                    <Button variant="secondary" disabled={page === listState.pages} onClick={() => setPage(page + 1)}>
                        Successiva <ChevronRight className="size-5" />
                    </Button>
                </div>}
        </div>
    )
}

export default HomePage
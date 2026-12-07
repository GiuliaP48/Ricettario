import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Loader2, Plus, RotateCw, Search } from "lucide-react";
import { AutoSkeleton } from "auto-skeleton-react";
import type { Category, Recipe } from "../types";
import { env } from "../utils/env";
import Button from "../components/Button";
import Input from "../components/Input";
import RecipeRow from "../components/RecipeRow";
import { useWeek } from "../context/WeekContext";

const HomePage = () => {
    // un solo stato per la lista: se sta caricando, se c'è stato un errore e le ricette arrivate dal backend
    const [listState, setListState] = useState({
        loading: true, // true mentre aspetto la risposta del server
        error: false, // true se il server non risponde (per esempio json-server spento)
        recipes: [] as Recipe[], // le ricette arrivate dal backend
    });
    // categories --> per mostrare il nome della categoria in ogni riga
    const [categories, setCategories] = useState<Category[]>([]);
    // deletingId --> l'id della ricetta che sto eliminando (vuoto se non ne sto eliminando nessuna)
    const [deletingId, setDeletingId] = useState("");
    // errorMessage --> il messaggio da mostrare se un'eliminazione non riesce (vuoto = nessun messaggio)
    const [errorMessage, setErrorMessage] = useState("");

    // useSearchParams --> lo uso per non perdere la ricerca quando ricarico la pagina o copio il link
    const [searchParams, setSearchParams] = useSearchParams();
    const [searchText, setSearchText] = useState(searchParams.get('search') || "");
    const debounce = useRef<ReturnType<typeof setTimeout>>(undefined);

    // la settimana e le funzioni per cambiarla, prese dal context
    const { week, addToWeek, removeFromWeek } = useWeek();

    // ricerca: salvo il testo nell'indirizzo e chiedo al backend le ricette con quel testo nel titolo
    function searchRecipes(e?: React.SubmitEvent<HTMLFormElement>) {
        e?.preventDefault(); // la pagina non si ricarica
        const text = searchText.trim();
        // se il campo è vuoto tolgo la ricerca dall'indirizzo, altrimenti scrivo ?search=testo
        setSearchParams(text ? { search: text } : {});
        // inizio a caricare (le ricette di prima restano finché non arrivano quelle nuove)
        setListState(prev => ({ ...prev, loading: true, error: false }));

        // where --> le ricette che contengono il testo nel titolo (con il testo vuoto le trova tutte)
        const where = { title: { contains: text } };
    
        fetch(`${env.backendUrl}/recipes?_where=${JSON.stringify(where)}`)
            .then(res => res.json())
            .then(data => {
                setListState({ loading: false, error: false, recipes: data });
            })
            // .catch --> se il server non risponde: mostro il messaggio con «Riprova»
            .catch(() => {
                setListState({ loading: false, error: true, recipes: [] });
            })
    }

    // elimino la ricetta dal backend, poi la tolgo dalla lista e dalla settimana
    function onDeleteRecipe(id: string) {
        setDeletingId(id);
        setErrorMessage("");
        fetch(`${env.backendUrl}/recipes/${id}`, { method: 'DELETE' })
            .then(() => {
                // filter --> tengo tutte le ricette tranne quella eliminata
                setListState(prev => ({ ...prev, recipes: prev.recipes.filter(r => r.id !== id) }));
                removeFromWeek(id);
                setDeletingId("");
            })
            // se non riesce: tolgo la rotellina, torna il bottone e mostro il messaggio (la ricetta resta nella lista)
            .catch(() => {
                setDeletingId("");
                setErrorMessage("Non è stato possibile eliminare la ricetta. Controlla che il server sia acceso e riprova.");
            })
    }

    // carico le categorie: all'apertura della pagina e quando clicco «Riprova»
    function loadCategories() {
        fetch(env.backendUrl + '/categories')
            .then(res => res.json())
            .then(data => setCategories(data))
            // se va in errore lo dice già la ricerca delle ricette, qui non faccio niente
            .catch(() => { })
    }

    // [] --> titolo della scheda e categorie: una volta sola, quando si apre la pagina
    useEffect(() => {
        document.title = "Ricettario";
        loadCategories();
    }, [])

    // [searchText] --> ogni volta che scrivo, aspetto 300 millisecondi dall'ultima lettera e poi cerco
    useEffect(() => {
        clearTimeout(debounce.current);
        debounce.current = setTimeout(() => {
            searchRecipes()
        }, 300)
    }, [searchText])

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

            {/* ricerca: cerca mentre scrivo (debounce), anche premendo Invio */}
            <form onSubmit={searchRecipes} className="relative mb-6">
                <Input className="pl-12" placeholder="Cerca per titolo..." value={searchText} onChange={(valore) => setSearchText(valore)} />
                <Search className="size-5 opacity-60 absolute left-4 top-1/2 -translate-y-1/2" />
            </form>

            {/* messaggio se un'eliminazione non è riuscita */}
            {errorMessage && <p className="rounded-xl border border-red-200 bg-red-50 p-4 mb-6 text-center text-red-700">{errorMessage}</p>}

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
                        <div className="rounded-xl border border-red-200 bg-red-50 p-6 flex flex-col items-center gap-3 text-center">
                            <p className="font-semibold text-red-700">Non riesco a caricare le ricette</p>
                            <p className="text-sm text-red-600">Controlla che il server sia acceso e riprova.</p>
                            {/* Riprova --> rifaccio la stessa ricerca e ricarico le categorie */}
                            <Button variant="danger" onClick={() => { searchRecipes(); loadCategories(); }}>
                                <RotateCw className="size-4" /> Riprova
                            </Button>
                        </div>
                        // 3. lista vuota
                        : !listState.recipes.length ?
                            <p className="text-stone-500 text-center italic">
                                {/* se sto cercando e non ci sono ricette che contengono quel testo dico che non ho trovato niente, altrimenti se nella lista non c'è niente dico che non ci sono ricette */}
                                {searchText.trim() ? `Nessuna ricetta con «${searchText.trim()}» nel titolo` : 'Non ci sono ricette'}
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
                                    // true solo per la riga che sto eliminando: la rotellina gira solo lì
                                    isDeleting={deletingId === recipe.id}
                                />
                            )}
            </div>
        </div>
    )
}

export default HomePage
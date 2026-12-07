import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, RotateCw } from "lucide-react";
import { AutoSkeleton } from "auto-skeleton-react";
import type { Category, Recipe } from "../types";
import { env } from "../utils/env";
import { useWeek } from "../context/WeekContext";
import Button from "../components/Button";
import RecipeDetail from "../components/RecipeDetail";
import RecipeForm from "../components/RecipeForm";
import NotFoundPage from "./NotFoundPage";

const RecipePage = () => {
    // useParams --> legge i parametri dell'indirizzo: da /recipe/3 prendo l'id "3"
    const { id } = useParams<{ id: string }>();

    const navigate = useNavigate();

    // week, addToWeek, removeFromWeek e updateInWeek --> per il bottone della settimana e per aggiornarla quando elimino o modifico
    const { week, addToWeek, removeFromWeek, updateInWeek } = useWeek();

    // recipe --> la ricetta da mostrare: all'inizio è vuota (undefined), poi la riempie la fetch
    const [recipe, setRecipe] = useState<Recipe>();
    // isDeleting --> true mentre aspetto il backend: fa girare la rotellina e blocca il cestino
    const [isDeleting, setIsDeleting] = useState(false);
    // notFound --> true se il server risponde che la ricetta con questo id non esiste
    const [notFound, setNotFound] = useState(false);
    // loadError --> true se il server non risponde (per esempio json-server spento): mostro «Riprova»
    const [loadError, setLoadError] = useState(false);
    // categories --> per il nome della categoria nel dettaglio e per la tendina del form
    const [categories, setCategories] = useState<Category[]>([]);
    // some --> true se nella settimana c'è una ricetta con lo stesso id (come nella lista)
    const inWeek = week.some(r => r.id === recipe?.id);
    // deleteError e saveError --> i messaggi se l'eliminazione o il salvataggio non riescono (vuoto = nessun messaggio)
    const [deleteError, setDeleteError] = useState("");
    const [saveError, setSaveError] = useState("");

    // carico la ricetta: all'apertura, quando cambia l'id e quando clicco «Riprova»
    function loadRecipe() {
        // resetto tutto: torno allo scheletro, tolgo il "non trovata" e il messaggio di errore
        setNotFound(false);
        setLoadError(false);
        setRecipe(undefined);

        fetch(`${env.backendUrl}/recipes/${id}`)
            .then(res => {
                // 404 --> nel db.json non c'è nessuna ricetta con questo id: mi fermo, senza salvare niente
                if (res.status === 404) {
                    setNotFound(true);
                    return;
                }
                return res.json();
            })
            .then(data => {
                // se la ricetta non esiste (404) data è vuoto: mi fermo
                if (!data) return;
                // altrimenti salvo la ricetta: lo scheletro sparisce e compaiono dettaglio e form
                setRecipe(data);
                document.title = `${data.title} | Ricettario`;
            })
            // .catch --> il server non risponde: tolgo lo scheletro e mostro il messaggio con «Riprova»
            .catch(() => {
                setLoadError(true);
            });
    }

    // carico le categorie: all'apertura e quando clicco «Riprova»
    function loadCategories() {
        fetch(env.backendUrl + '/categories')
            .then(res => res.json())
            .then(data => setCategories(data))
            .catch(() => { });
    }

    // [id] --> quando cambia l'id ricarico la ricetta
    useEffect(() => {
        loadRecipe();
    }, [id])

    // [] --> le categorie le carico una volta sola
    useEffect(() => {
        loadCategories();
    }, [])

    // PUT --> salvo sul backend la ricetta modificata e aggiorno il dettaglio
    async function onUpdateRecipe(data: Omit<Recipe, 'id'>) {
        setSaveError(""); // tolgo il messaggio di un tentativo precedente
        await fetch(`${env.backendUrl}/recipes/${id}`, {
            method: 'PUT',
            // ...recipe --> tengo tutto quello che c'era (anche l'id), ...data --> sovrascrivo i campi del form
            body: JSON.stringify({ ...recipe, ...data }),
            headers: { 'Content-Type': 'application/json' },
        })
            .then(res => res.json())
            // il backend mi risponde con la ricetta aggiornata: la metto nello state e il dettaglio si ridisegna
            .then(updatedRecipe => {
                setRecipe(updatedRecipe);
                // se è nella settimana aggiorno anche la sua "copia", così il totale dei minuti nell'intestazione è aggiornato
                updateInWeek(updatedRecipe);
            })
            // se non riesce: messaggio; il dettaglio e la settimana restano come prima, il form tiene quello che ho scritto
            .catch(() => {
                setSaveError("Non è stato possibile salvare le modifiche. Controlla che il server sia acceso e riprova.");
            });
    }

    // annulla modifiche: restituisco al form una copia della ricetta salvata
    function resetForm() {
        setRecipe({ ...recipe! });
    }

    // DELETE --> elimino la ricetta dal backend, la tolgo dalla settimana e torno alla lista
    function onDeleteRecipe() {
        setIsDeleting(true);
        setDeleteError(""); // tolgo il messaggio di un tentativo precedente
        fetch(`${env.backendUrl}/recipes/${id}`, {
            method: 'DELETE',
        })
            .then(() => {
                // se era nella settimana esce anche da lì (e dai totali dell'intestazione)
                removeFromWeek(id!);
                navigate('/');
            })
            // se non riesce: fermo la rotellina (torna il cestino) e mostro il messaggio, resto sul dettaglio
            .catch(() => {
                setIsDeleting(false);
                setDeleteError("Non è stato possibile eliminare la ricetta. Controlla che il server sia acceso e riprova.");
            });
    }

    // se la ricetta non esiste mostro la pagina "non trovata" invece del dettaglio
    if (notFound) {
        return <NotFoundPage title="Ricetta non trovata" message="Forse è stata eliminata, oppure l'indirizzo è sbagliato." />;
    }

    // find --> cerco la categoria con lo stesso id della ricetta;
    const categoryName = categories.find(c => c.id === recipe?.categoryId)?.name;

    return (
        <div className="max-w-xl mx-auto mt-12">
            {/* 1. freccia per tornare alla lista */}
            <div className="flex items-center gap-3 mb-6">
                <Link to={'/'}>
                    <Button onlyIcon variant="secondary">
                        <ArrowLeft />
                    </Button>
                </Link>
                <p className="text-stone-500">Le mie ricette</p>
            </div>

            {/* il server non risponde: messaggio con «Riprova» al posto del dettaglio e del form */}
            {loadError ?
                <div className="rounded-xl border border-red-200 bg-red-50 p-6 flex flex-col items-center gap-3 text-center">
                    <p className="font-semibold text-red-700">Non riesco a caricare la ricetta</p>
                    <p className="text-sm text-red-600">Controlla che il server sia acceso e riprova.</p>
                    {/* Riprova --> ricarico la ricetta e le categorie */}
                    <Button variant="danger" onClick={() => { loadRecipe(); loadCategories(); }}>
                        <RotateCw className="size-4" /> Riprova
                    </Button>
                </div>
                : <>
                    {/* messaggio se l'eliminazione non è riuscita */}
                    {deleteError && <p className="rounded-xl border border-red-200 bg-red-50 p-4 mb-6 text-center text-red-700">{deleteError}</p>}

                    {/* 2. il dettaglio: mentre carica lo scheletro con una ricetta finta, poi quella vera */}
                    {!recipe ?
                        <AutoSkeleton loading>
                            <RecipeDetail
                                recipe={{ id: "", title: "Titolo della ricetta", minutes: 0, servings: 0, difficulty: 'facile', vegetarian: false, categoryId: "" }}
                                onAdd={() => { }}
                                onDelete={() => { }}
                            />
                        </AutoSkeleton>
                        : <RecipeDetail
                            recipe={recipe}
                            categoryName={categoryName}
                            onDelete={onDeleteRecipe}
                            isDeleting={isDeleting}
                            inWeek={inWeek}
                            onAdd={() => addToWeek(recipe)}
                            onRemove={() => removeFromWeek(recipe.id)}
                        />}

                    {/* 3. il form per modificare: mentre la ricetta arriva lo mostro come scheletro */}
                    <div className="mt-8">
                        <h2 className="font-bold text-2xl mb-4">Modifica ricetta</h2>
                        {/* messaggio se il salvataggio non è riuscito */}
                        {saveError && <p className="rounded-xl border border-red-200 bg-red-50 p-4 mb-4 text-center text-red-700">{saveError}</p>}
                        <AutoSkeleton loading={!recipe}>
                            <RecipeForm editingRecipe={recipe} onSubmit={onUpdateRecipe} onCancel={resetForm} categories={categories} />
                        </AutoSkeleton>
                    </div>
                </>}
        </div>
    )
}
export default RecipePage
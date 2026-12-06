import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { AutoSkeleton } from "auto-skeleton-react";
import type { Recipe } from "../types";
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

    // removeFromWeek --> mi serve per togliere dalla settimana la ricetta eliminata
    const { removeFromWeek } = useWeek();

    // recipe --> la ricetta da mostrare: all'inizio è vuota (undefined), poi la riempie la fetch
    const [recipe, setRecipe] = useState<Recipe>();
    // isDeleting --> true mentre aspetto il backend: fa girare la rotellina e blocca il cestino
    const [isDeleting, setIsDeleting] = useState(false);
    // notFound --> true se il server risponde che la ricetta con questo id non esiste
    const [notFound, setNotFound] = useState(false);

    // [id] --> quando cambia l'id ricarico la ricetta
    useEffect(() => {
        async function loadRecipe() {
            // resetto la ricetta di prima: torno allo scheletro e tolgo il "non trovata"
            setNotFound(false);
            setRecipe(undefined);

            const res = await fetch(`${env.backendUrl}/recipes/${id}`);
            // 404 --> nel db.json non c'è nessuna ricetta con questo id: mi fermo, senza salvare niente
            if (res.status === 404) {
                setNotFound(true);
                return;
            }
            const data = await res.json();
            setRecipe(data);
            document.title = `${data.title} | Ricettario`;
        }
        loadRecipe();
    }, [id])

    // PUT --> salvo sul backend la ricetta modificata e aggiorno il dettaglio
    async function onUpdateRecipe(data: Omit<Recipe, 'id'>) {
        const res = await fetch(`${env.backendUrl}/recipes/${id}`, {
            method: 'PUT',
            // ...recipe --> tengo tutto quello che c'era (anche l'id), ...data --> sovrascrivo i campi del form
            body: JSON.stringify({ ...recipe, ...data }),
            headers: { 'Content-Type': 'application/json' },
        });
        // il backend mi risponde con la ricetta aggiornata: la metto nello state e il dettaglio si ridisegna
        const updatedRecipe = await res.json();
        setRecipe(updatedRecipe);
    }

    // annulla modifiche: restituisco al form una copia della ricetta salvata
    function resetForm() {
        setRecipe({ ...recipe! });
    }

    // DELETE --> elimino la ricetta dal backend, la tolgo dalla settimana e torno alla lista
    async function onDeleteRecipe() {
        setIsDeleting(true);
        await fetch(`${env.backendUrl}/recipes/${id}`, {
            method: 'DELETE',
        });
        // se era nella settimana esce anche da lì (e dai totali dell'intestazione)
        removeFromWeek(id!);
        navigate('/');
    }

    // se la ricetta non esiste mostro la pagina "non trovata" invece del dettaglio
    if (notFound) {
        return <NotFoundPage title="Ricetta non trovata" message="Forse è stata eliminata, oppure l'indirizzo è sbagliato." />;
    }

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

            {/* 2. il dettaglio: mentre carica lo scheletro con una ricetta finta, poi quella vera */}
            {!recipe ? 
            <AutoSkeleton loading>
                <RecipeDetail 
                    recipe={{ id: "", title: "Titolo della ricetta", minutes: 0, servings: 0, difficulty: 'facile', vegetarian: false, categoryId: "" }} 
                    onDelete={() => { }} 
                />
            </AutoSkeleton>
                : <RecipeDetail recipe={recipe} onDelete={onDeleteRecipe} isDeleting={isDeleting} />}

            {/* 3. il form per modificare: mentre la ricetta arriva lo mostro come scheletro */}
            <div className="mt-8">
                <h2 className="font-bold text-2xl mb-4">Modifica ricetta</h2>
                <AutoSkeleton loading={!recipe}>
                    <RecipeForm editingRecipe={recipe} onSubmit={onUpdateRecipe} onCancel={resetForm} />
                </AutoSkeleton>
            </div>
        </div>
    )
}
export default RecipePage
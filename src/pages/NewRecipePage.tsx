import { Link, useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";
import type { Category, Recipe } from "../types";
import { env } from "../utils/env";
import Button from "../components/Button";
import RecipeForm from "../components/RecipeForm";
import { useEffect, useState } from "react";

const NewRecipePage = () => {
    const navigate = useNavigate();

    // categories --> le categorie per la tendina del form
    const [categories, setCategories] = useState<Category[]>([]);
    // errorMessage --> il messaggio se il salvataggio non riesce (vuoto = nessun messaggio)
    const [errorMessage, setErrorMessage] = useState("");
    // recipes --> le ricette già salvate, mi servono solo per controllare i doppioni nel form
    const [recipes, setRecipes] = useState<Recipe[]>([]);

    // [] --> quando si apre la pagina: cambio il titolo della scheda e carico categorie e ricette
    useEffect(() => {
        document.title = "Nuova ricetta | Ricettario";
        // carico le categorie dal backend per la tendina
        fetch(env.backendUrl + '/categories')
            .then(res => res.json())
            .then(data => setCategories(data))
            .catch(() => { });
        // carico le ricette per il controllo dei titoli doppi
        fetch(env.backendUrl + '/recipes')
            .then(res => res.json())
            .then(data => setRecipes(data))
            .catch(() => { });
    }, [])

    // POST --> aggiungo la ricetta nuova sul backend e torno alla lista
    async function onAddRecipe(data: Omit<Recipe, 'id'>) {
        setErrorMessage(""); // tolgo il messaggio di un tentativo precedente
        await fetch(env.backendUrl + '/recipes', {
            method: 'POST',
            body: JSON.stringify(data),
            headers: { 'Content-Type': 'application/json' },
        })
            .then(() => navigate('/'))
            // se non riesce: mostro il messaggio e non cambio pagina, così posso riprovare
            .catch(() => {
                setErrorMessage("Non è stato possibile salvare la ricetta. Controlla che il server sia acceso e riprova.");
            });
    }

    return (
        <div className="max-w-xl mx-auto mt-12">
            {/* freccia per tornare alla lista e titolo */}
            <div className="flex items-center gap-3 mb-6">
                <Link to={'/'}>
                    <Button onlyIcon variant="secondary" aria-label="Torna alla lista">
                        <ArrowLeft />
                    </Button>
                </Link>
                <h1 className="font-bold text-4xl">Aggiungi nuova ricetta</h1>
            </div>
            {/* messaggio se il salvataggio non è riuscito */}
            {errorMessage && <p className="rounded-xl border border-red-200 bg-red-50 p-4 mb-6 text-center text-red-700 dark:border-red-900 dark:bg-red-900/30 dark:text-red-300">{errorMessage}</p>}
            {/* form per l'aggiunta di una nuova ricetta */}
            <RecipeForm onSubmit={onAddRecipe} categories={categories} existingTitles={recipes.map(recipe => recipe.title)} />
        </div>
    )
}

export default NewRecipePage
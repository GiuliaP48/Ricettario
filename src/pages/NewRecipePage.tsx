import { Link, useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";
import type { Recipe } from "../types";
import { env } from "../utils/env";
import Button from "../components/Button";
import RecipeForm from "../components/RecipeForm";
import { useEffect } from "react";

const NewRecipePage = () => {
    const navigate = useNavigate();

    // [] --> cambio il titolo della scheda una volta sola, quando si apre la pagina
    useEffect(() => {
        document.title = "Nuova ricetta | Ricettario";
    }, [])

    // POST --> aggiungo la ricetta nuova sul backend e torno alla lista
    async function onAddRecipe(data: Omit<Recipe, 'id'>) {
        await fetch(env.backendUrl + '/recipes', {
            method: 'POST',
            body: JSON.stringify(data),
            headers: { 'Content-Type': 'application/json' },
        });
        navigate('/');
    }

    return (
        <div className="max-w-xl mx-auto mt-12">
            {/* freccia per tornare alla lista e titolo */}
            <div className="flex items-center gap-3 mb-6">
                <Link to={'/'}>
                    <Button onlyIcon variant="secondary">
                        <ArrowLeft />
                    </Button>
                </Link>
                <h1 className="font-bold text-4xl">Aggiungi nuova ricetta</h1>
            </div>
            {/* form per l'aggiunta di una nuova ricetta */}
            <RecipeForm onSubmit={onAddRecipe} />
        </div>
    )
}

export default NewRecipePage
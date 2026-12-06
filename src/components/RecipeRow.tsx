import { Clock, Minus, Plus, Sprout, Users } from "lucide-react";
import type { Recipe } from "../types";
import Button from "./Button";
import { Link } from "react-router";
import { cn } from "../utils/cn";

type RecipeProps = {
    recipe: Recipe; // la ricetta da mostrare
    inWeek?: boolean; // true se la ricetta è già nella settimana
    onAdd?: () => void; // la funzione che parte quando clicco "+": me la passa la pagina
    onRemove?: () => void; // la funzione che parte quando clicco "-": me la passa la pagina
}

const RecipeRow = ({ recipe, inWeek, onAdd, onRemove }: RecipeProps) => {
    return (
        <div className="flex items-center justify-between p-4 rounded-xl border border-stone-200 bg-white gap-4">
            <div className="flex-1">
                {/* titolo e se è vegetariana (la fogliolina) */}
                <div className="flex items-center gap-2 mb-1">
                    {/* Link --> cliccando il titolo apro il dettaglio di questa ricetta */}
                    <Link to={`/recipe/${recipe.id}`} className="font-bold hover:underline">{recipe.title}</Link>
                    {recipe.vegetarian && <Sprout className="size-5 text-green-600" strokeWidth={2.5} aria-label="Vegetariana" />}
                </div>
                {/* minuti, persone e difficoltà */}
                <div className="flex items-center gap-3 text-sm text-stone-500">
                    <span className="flex items-center gap-1"><Clock className="size-4" /> {recipe.minutes} min</span>
                    <span className="flex items-center gap-1"><Users className="size-4" /> {recipe.servings} persone</span>
                    {/* badge della difficoltà: stessi colori del dettaglio */}
                    <span className={cn(
                        "px-2 py-0.5 rounded-full text-xs font-semibold",
                        {
                            "bg-yellow-100 text-yellow-800": recipe.difficulty === 'facile',
                            "bg-orange-100 text-orange-800": recipe.difficulty === 'media',
                            "bg-red-100 text-red-800": recipe.difficulty === 'difficile',
                        }
                    )}>
                        {recipe.difficulty}
                    </span>
                </div>
            </div>

            {/* ricetta già nella settimana: − verde, che diventa verde scuro con il mouse sopra (cliccandolo la tolgo) */}
            {inWeek
                ? <Button
                    onlyIcon
                    variant="primary"
                    aria-label="Togli dalla settimana"
                    onClick={onRemove}
                >
                    <Minus className="size-5" />
                </Button>
                // ricetta non ancora nella settimana: + grigio, che diventa verde con il mouse sopra (cliccandolo la aggiungo) 
                : <Button
                    onlyIcon
                    variant="secondary"
                    className="bg-stone-100 text-green-700 enabled:hover:bg-green-700 enabled:hover:text-white"
                    aria-label="Aggiungi alla settimana"
                    onClick={onAdd}
                >
                    <Plus className="size-5" />
                </Button>}
        </div>
    )
}

export default RecipeRow
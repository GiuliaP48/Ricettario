import { Clock, Minus, Plus, Sprout, Star, Users, Trash2 } from "lucide-react";
import type { Recipe } from "../types";
import Button from "./Button";
import { Link } from "react-router";
import { cn } from "../utils/cn";
import CategoryBadge from "./CategoryBadge";

type RecipeProps = {
    recipe: Recipe; // la ricetta da mostrare
    inWeek?: boolean; // true se la ricetta è già nella settimana
    onAdd?: () => void; // la funzione che parte quando clicco "+"
    onRemove?: () => void; // la funzione che parte quando clicco "-"
    categoryName?: string; // il nome della categoria
    onDelete?: () => void; // la funzione che parte quando clicco il cestino
}

const RecipeRow = ({ recipe, inWeek, onAdd, onRemove, categoryName, onDelete }: RecipeProps) => {
    return (
        <div className="flex items-center justify-between p-4 rounded-xl border border-stone-200 bg-white gap-4 dark:border-stone-700 dark:bg-stone-800">
            <div className="flex-1">
                {/* la categoria poi separata da un trattino il titolo e se è vegetariana (la fogliolina) */}
                <div className="flex items-center gap-2 mb-1">
                    {categoryName && <>
                        <CategoryBadge name={categoryName} />
                        <span className="text-stone-300 dark:text-stone-600">–</span>
                    </>}
                    <Link to={`/recipe/${recipe.id}`} className="font-bold hover:underline">{recipe.title}</Link>
                    {recipe.vegetarian && <Sprout className="size-5 text-green-600" strokeWidth={2.5} aria-label="Vegetariana" />}
                </div>
                {/* minuti, persone e difficoltà */}
                <div className="flex items-center gap-3 text-sm text-stone-500 dark:text-stone-400">
                    <span className="flex items-center gap-1"><Clock className="size-4" /> {recipe.minutes} min</span>
                    <span className="flex items-center gap-1"><Users className="size-4" /> {recipe.servings} persone</span>
                    {/* badge della difficoltà: stessi colori del dettaglio (nello scuro: sfondo scuro e scritta chiara) */}
                    <span className={cn(
                        "px-2 py-0.5 rounded-full text-xs font-semibold",
                        {
                            "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-200": recipe.difficulty === 'facile',
                            "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200": recipe.difficulty === 'media',
                            "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200": recipe.difficulty === 'difficile',
                        }
                    )}>
                        {recipe.difficulty}
                    </span>
                </div>
            </div>

            {/* bottoni uno accanto all'altro: voto con bottone settimana a sinistra e cestino a destra */}
            <div className="flex items-center gap-7">

                {/* voto: solo se la ricetta è votata, come nello stile del podio prima dei bottoni */}
                {recipe.rating && <span className="flex items-center gap-1 text-sm font-semibold text-stone-500 dark:text-stone-400">
                    <Star className="size-4 fill-yellow-400 text-yellow-400" /> {recipe.rating}/5
                </span>}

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
                        className="bg-stone-100 text-green-700 enabled:hover:bg-green-700 enabled:hover:text-white dark:bg-stone-700 dark:text-green-400 dark:enabled:hover:bg-green-700 dark:enabled:hover:text-white"
                        aria-label="Aggiungi alla settimana"
                        onClick={onAdd}
                    >
                        <Plus className="size-5" />
                    </Button>}

                {/* cestino: piccolo e grigio, diventa rosso con il mouse sopra */}
                {onDelete && <Button
                    onlyIcon
                    variant="danger"
                    className="h-7 bg-transparent text-stone-400 enabled:hover:bg-transparent enabled:hover:text-red-600"
                    aria-label="Elimina ricetta"
                    onClick={onDelete}
                >
                    <Trash2 className="size-4" />
                </Button>}
            </div>
        </div>
    )
}

export default RecipeRow
import { ChefHat, Clock, Minus, Plus, Sprout, Users, Star } from "lucide-react";
import { MorphIcon } from "morphicons/react";
import { Loader2, Trash2 } from "lucide";
import type { Recipe } from "../types";
import { cn } from "../utils/cn";
import Button from "./Button";
import CategoryBadge from "./CategoryBadge";

type RecipeDetailProps = {
    recipe: Recipe; // la ricetta da mostrare
    onDelete?: () => void; // la funzione che parte quando clicco il cestino: me la passa la pagina
    isDeleting?: boolean; // true mentre aspetto che il server elimini la ricetta: il cestino si blocca e diventa una rotellina
    categoryName?: string; // il nome della categoria
    inWeek?: boolean; // true se la ricetta è già nella settimana
    onAdd?: () => void; // la funzione che parte quando clicco "Aggiungi alla settimana"
    onRemove?: () => void; // la funzione che parte quando clicco "Togli dalla settimana"
    onRate?: (rating: number) => void; // la funzione che parte quando clicco una stella: riceve il voto (da 1 a 5)
}

const RecipeDetail = ({ recipe, onDelete, isDeleting, categoryName, inWeek, onAdd, onRemove, onRate }: RecipeDetailProps) => {
    return (
        <div className="rounded-xl border border-stone-200 bg-white p-6 dark:border-stone-700 dark:bg-stone-800">
            {/* 1. sopra la categoria, poi il titolo (con la fogliolina) e il cestino, sotto le stelle del voto */}
            <div className="mb-6">
                {categoryName && <div className="mb-2"><CategoryBadge name={categoryName} /></div>}

                {/* riga del titolo: a sinistra titolo e fogliolina, a destra il cestino */}
                <div className="flex items-start justify-between gap-3">
                    {/* inline così le fogliolina segue l'ultima parola anche quando il titolo va a capo */}
                    <h1 className="font-bold text-3xl">
                        {recipe.title}
                        {recipe.vegetarian && <Sprout className="inline size-6 ml-2 align-middle text-green-600" strokeWidth={2.5} aria-label="Vegetariana" />}
                    </h1>

                    {onDelete &&
                        <Button
                            variant="danger"
                            onlyIcon
                            className="bg-transparent text-red-600 enabled:hover:bg-red-600 enabled:hover:text-white dark:text-red-400 dark:enabled:hover:text-white"
                            disabled={isDeleting}
                            aria-label="Elimina ricetta"
                            onClick={onDelete}
                        >
                            {/* rotellina mentre elimina, altrimenti il cestino */}
                            <MorphIcon className={cn('size-5', isDeleting && 'animate-spin')} icon={isDeleting ? Loader2 : Trash2} />
                        </Button>}
                </div>
                {/* stelle del voto: 5 bottoni; quelle fino al voto sono gialle e piene, le altre grigie */}
                {onRate &&
                    <div className="flex mt-2">
                        {[1, 2, 3, 4, 5].map(n =>
                            <Button
                                key={n}
                                variant="secondary"
                                onlyIcon
                                className="bg-transparent enabled:hover:bg-transparent dark:bg-transparent dark:enabled:hover:bg-transparent"
                                aria-label={`Voto ${n} su 5`}
                                onClick={() => onRate(n)}
                            >
                                <Star className={cn('size-6', n <= (recipe.rating || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-stone-300 dark:text-stone-600')} />
                            </Button>
                        )}
                    </div>}
            </div>

            {/* 2. tre riquadri uno accanto all'altro */}
            <div className="flex gap-3">
                <div className="w-full rounded-lg bg-stone-200/60 p-3 dark:bg-stone-700">
                    <p className="flex items-center gap-1 text-sm text-stone-500 dark:text-stone-400"><Clock className="size-4" /> Tempo</p>
                    <p className="font-semibold">{recipe.minutes} minuti</p>
                </div>
                <div className="w-full rounded-lg bg-stone-200/60 p-3 dark:bg-stone-700">
                    <p className="flex items-center gap-1 text-sm text-stone-500 dark:text-stone-400"><Users className="size-4" /> Persone</p>
                    <p className="font-semibold">{recipe.servings}</p>
                </div>
                {/* difficoltà: il colore cambia in base al livello */}
                <div className={cn(
                    "w-full rounded-lg p-3",
                    {
                        "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-200": recipe.difficulty === 'facile',
                        "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200": recipe.difficulty === 'media',
                        "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200": recipe.difficulty === 'difficile',
                    }
                )}>
                    <p className="flex items-center gap-1 text-sm opacity-70"><ChefHat className="size-4" /> Difficoltà</p>
                    <p className="font-semibold">{recipe.difficulty}</p>
                </div>
            </div>

            {/* 3. bottone della settimana, in fondo alla scheda */}
            {onAdd && (inWeek
                // già nella settimana: verde pieno, cliccandolo la tolgo
                ? <Button variant="primary" className="w-full mt-6 border border-green-700" onClick={onRemove}>
                    <Minus className="size-5" /> Togli dalla settimana
                </Button>
                // non ancora nella settimana: bordo verde e scritta verde, che diventa tutto verde con il mouse sopra
                : <Button variant="secondary" className="w-full mt-6 border border-green-700 bg-transparent text-green-700 enabled:hover:bg-green-700 enabled:hover:text-white dark:border-green-500 dark:bg-transparent dark:text-green-400 dark:enabled:hover:bg-green-700 dark:enabled:hover:text-white" onClick={onAdd}>
                    <Plus className="size-5" /> Aggiungi alla settimana
                </Button>)}
        </div>
    )
}

export default RecipeDetail
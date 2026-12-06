import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Plus } from "lucide-react";
import { AutoSkeleton } from "auto-skeleton-react";
import type { Recipe } from "../types";
import { env } from "../utils/env";
import Button from "../components/Button";
import RecipeRow from "../components/RecipeRow";
import { useWeek } from "../context/WeekContext";

const HomePage = () => {
    // recipes --> le ricette che arrivano dal backend
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    // loading --> true finché le ricette non arrivano dal backend
    const [loading, setLoading] = useState(true);

    // la settimana e le funzioni per cambiarla, prese dal context
    const { week, addToWeek, removeFromWeek } = useWeek();

    // collego con il backend: [] --> carico le ricette una volta sola, quando si apre la pagina
    useEffect(() => {
        document.title = "Ricettario";

        fetch(env.backendUrl + '/recipes')
            .then(res => res.json())
            .then(data => {
                setRecipes(data);
                setLoading(false);
            })
    }, [])

    return (
        <div>
            {/* titolo e bottone per aggiungere una ricetta */}
            <div className="flex items-center justify-between gap-4 mb-8">
                <h1 className="font-bold text-4xl">Le mie ricette</h1>

                {/* Link --> mi porta alla pagina "Nuova ricetta" */}
                <Link to={'/recipe/new'}>
                    <Button variant="primary">
                        <Plus /> Nuova ricetta
                    </Button>
                </Link>
            </div>

            {/* lista: mentre carica lo scheletro, se è vuota un messaggio, altrimenti le ricette */}
            <div className="flex flex-col gap-3">
                {loading ? <AutoSkeleton loading>
                    <div className="flex flex-col gap-3">
                        {/* 6 ricette finte con map --> ripeto la stessa riga 6 volte */}
                        {[1, 2, 3, 4, 5, 6].map(n =>
                            <RecipeRow key={n} recipe={{ id: "", title: "", minutes: 0, servings: 0, difficulty: 'facile', vegetarian: false, categoryId: "" }} />
                        )}
                    </div>
                </AutoSkeleton>
                    : !recipes.length ? <p className="text-stone-500 text-center italic">Non ci sono ricette</p>
                        : recipes.map(recipe =>
                            <RecipeRow
                                key={recipe.id}
                                recipe={recipe}
                                // some --> true se nella settimana c'è una ricetta con lo stesso id
                                inWeek={week.some(r => r.id === recipe.id)}
                                onAdd={() => addToWeek(recipe)}
                                onRemove={() => removeFromWeek(recipe.id)}
                            />
                        )}
            </div>
        </div>
    )
}

export default HomePage
import { CakeSlice, Carrot, ChefHat, Drumstick, Sandwich, Soup } from "lucide-react";

type CategoryBadgeProps = {
    name: string; // il nome della categoria: decide anche quale icona mostrare
}

// CategoryBadge --> il badge della categoria: bordo, icona e nome in verde
const CategoryBadge = ({ name }: CategoryBadgeProps) => {
    return (
        <span className="inline-flex items-center gap-1 rounded-full border border-green-700 px-2 py-0.5 text-xs font-semibold text-green-700">
            {/* l'icona cambia in base al nome della categoria; per una categoria nuova uso il cappello da cuoco */}
            {name === 'Antipasti' ? <Sandwich className="size-3.5" />
                : name === 'Primi' ? <Soup className="size-3.5" />
                    : name === 'Secondi' ? <Drumstick className="size-3.5" />
                        : name === 'Contorni' ? <Carrot className="size-3.5" />
                            : name === 'Dolci' ? <CakeSlice className="size-3.5" />
                                : <ChefHat className="size-3.5" />}
            {name}
        </span>
    )
}

export default CategoryBadge
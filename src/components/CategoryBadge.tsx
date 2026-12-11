import { CakeSlice, Carrot, ChefHat, Drumstick, Sandwich, Soup } from "lucide-react";
import { cn } from "../utils/cn";

type CategoryBadgeProps = {
    name: string; // il nome della categoria
    selected?: boolean; // true se è il filtro scelto nella home: verde pieno con scritta bianca
    className?: string; // classi in più (nella home lo faccio un po' più grande)
}

const CategoryBadge = ({ name, selected, className }: CategoryBadgeProps) => {
    return (
        <span className={cn(
            "inline-flex items-center gap-1 rounded-full border border-green-700 px-2 py-0.5 text-xs font-semibold text-green-700",
            "dark:border-green-500 dark:text-green-400",
            // scelto: sfondo verde e scritta bianca (anche nel tema scuro)
            selected && "bg-green-700 text-white dark:text-white",
            className
        )}>
            {/* l'icona cambia in base al nome della categoria */}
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
import { useEffect, useState } from "react";
import { Link, Outlet } from "react-router";
import { BookOpenText, CalendarDays, Moon, Sun } from "lucide-react";
import { useWeek } from "../context/WeekContext";
import { cn } from "../utils/cn";

// MainLayout --> la cornice comune a tutte le pagine: l'intestazione sopra, la pagina sotto
const MainLayout = () => {
    // week --> le ricette della settimana, prese dal context
    const { week } = useWeek();

    // theme --> il tema attivo, 'dark' o 'light': all'apertura prendo quello salvato nel localStorage (se non c'è niente, 'light')
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

    // [theme] --> ogni volta che cambio tema cambia data-theme sull'<html>, che accende o spegne le classi dark:, e lo salvo nel localStorage
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme])

    // reduce --> sommo i minuti di tutte le ricette della settimana, partendo da 0
    const totalMinutes = week.reduce((somma, recipe) => somma + recipe.minutes, 0);

    return (
        <div className="min-h-screen bg-stone-50 text-stone-800 dark:bg-stone-900 dark:text-stone-100 dark:scheme-dark">
            <header className="bg-green-700 text-white dark:bg-green-800">
                <div className="flex items-center justify-between px-8 py-4">
                    {/* Link --> cliccando il titolo torno alla lista */}
                    <Link to={'/'} className="flex items-center gap-3 font-bold text-2xl italic">
                        <BookOpenText />
                        Ricettario
                    </Link>

                    {/* a destra: la settimana e il bottone del tema */}
                    <div className="flex items-center gap-3">
                        {/* la settimana: quante ricette e quanti minuti in tutto */}
                        <span className="flex items-center gap-2 rounded-full bg-white text-green-800 px-4 py-1 text-sm font-semibold dark:bg-stone-900 dark:text-green-400">
                            <CalendarDays className="size-4" />
                            {/* con 1 scrivo "ricetta", con 0 o più di 1 "ricette" */}
                            {week.length} {week.length === 1 ? 'ricetta' : 'ricette'} · {totalMinutes} min
                        </span>

                        {/* interruttore del tema */}
                        <button
                            type="button"
                            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                            aria-label={theme === 'dark' ? 'Passa al tema chiaro' : 'Passa al tema scuro'}
                            className="relative flex items-center justify-between w-16 h-8 px-2 rounded-full bg-white/20 cursor-pointer"
                        >
                            {/* le due icone, sempre visibili ai lati */}
                            <Sun className="size-4 text-white/70" />
                            <Moon className="size-4 text-white/70" />
                            {/* il pallino bianco: nel tema chiaro sta a sinistra sopra il sole, nel tema scuro scivola a destra sopra la luna; dentro mostra l'icona del tema attivo */}
                            <span className={cn(
                                "absolute top-1 left-1 size-6 rounded-full bg-white text-green-800 flex items-center justify-center transition-transform",
                                theme === 'dark' && "translate-x-8"
                            )}>
                                {theme === 'dark' ? <Moon className="size-4" /> : <Sun className="size-4" />}
                            </span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Outlet --> qui la pagina dei children che corrisponde all'indirizzo */}
            <main className="max-w-3xl mx-auto p-6">
                <Outlet />
            </main>
        </div>
    )
}

export default MainLayout
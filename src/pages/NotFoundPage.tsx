import { Link } from "react-router";
import { ArrowLeft, SearchX } from "lucide-react";
import Button from "../components/Button";

type NotFoundPageProps = {
    title?: string; // se non lo passo vale "Pagina non trovata"
    message?: string; // la frase sotto il titolo: se non la passo vale "L'indirizzo che hai aperto non esiste."
}

// NotFoundPage --> la uso per un indirizzo che non esiste e per una ricetta che non esiste
const NotFoundPage = ({ title = 'Pagina non trovata', message = "L'indirizzo che hai aperto non esiste." }: NotFoundPageProps) => {
    return (
        <div className="max-w-xl mx-auto mt-12 rounded-xl border border-stone-200 bg-white p-8 flex flex-col items-center gap-4 text-center dark:border-stone-700 dark:bg-stone-800">
            <SearchX className="size-12 text-stone-400" />
            <h1 className="font-bold text-3xl">{title}</h1>
            <p className="text-stone-500 dark:text-stone-400">{message}</p>
            <Link to={'/'}>
                <Button variant="primary">
                    <ArrowLeft /> Torna alle ricette
                </Button>
            </Link>
        </div>
    )
}

export default NotFoundPage
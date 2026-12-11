import { cn } from "../utils/cn";

type InputProps = {
    placeholder: string;
    value: string | number;
    onChange: (valore: string) => void; // riceve il testo scritto dall'utente
    type?: string; // che tipo di campo è: "number" per minuti e persone; senza, è un campo di testo
    errors?: string[]; // i messaggi di errore di questo campo: se ce n'è almeno uno, bordo rosso e messaggi sotto
    className?: string; // classi in più da aggiungere da fuori
};

const Input = ({ placeholder, value, onChange, type, errors, className }: InputProps) => {
    return (
        <div>
            <input
                className={cn(
                    "bg-stone-200/60 rounded-lg w-full py-2 px-4",
                    // tema scuro: campo grigio scuro e placeholder grigio chiaro
                    "dark:bg-stone-700 dark:placeholder:text-stone-400",
                    // bordo rosso solo se c'è almeno un errore
                    errors && errors.length > 0 && "border-2 border-red-500",
                    className
                )}
                placeholder={placeholder}
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
            {/* mostro tutti gli errori del campo, uno sotto l'altro */}
            {errors?.map((error, i) => <p key={i} className="text-red-600 text-sm mt-1 px-4 dark:text-red-400">{error}</p>)}
        </div>
    )
}

export default Input
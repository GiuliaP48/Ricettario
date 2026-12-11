import type { ComponentProps } from "react";
import { cn } from "../utils/cn";

type ButtonProps = ComponentProps<'button'> & {
    variant?: 'primary' | 'danger' | 'secondary' | 'tertiary';
    type?: 'button' | 'submit'; // submit = invia il form, button = non lo invia
    onlyIcon?: boolean; // true quando dentro c'è solo un'icona: il bottone diventa quadrato
}
 
const Button = ({ variant = "primary", type = 'button', onlyIcon, ...props }: ButtonProps) => {

    return (
        <button
            {...props}
            type={type}
            className={cn(
                "rounded-lg font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex gap-2 items-center justify-center",
                onlyIcon ? 'h-9 aspect-square' : 'px-5 py-2',
                {
                    "bg-green-700 text-white enabled:hover:bg-green-800": variant === 'primary',
                    "bg-stone-200/60 text-stone-800 enabled:hover:bg-stone-300 dark:bg-stone-700 dark:text-stone-100 dark:enabled:hover:bg-stone-600": variant === 'secondary',
                    "border border-stone-300 bg-white text-stone-800 enabled:hover:bg-stone-100 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:enabled:hover:bg-stone-700": variant === 'tertiary',
                    "bg-red-600 text-white enabled:hover:bg-red-700": variant === 'danger',
                },
                props.className,
            )}
        >
        </button>
    )
}

export default Button
import { cn } from '@/helpers/utils';

const SLOT_SECONDS = 3;

const ANIMATIONS = {
    2: 'animate-swap-2',
    3: 'animate-swap-3',
};

export const AlternatingLine = ({ items, className }) => {
    if (items.length === 1) return items[0];

    return (
        <div className={cn('grid min-w-0', className)}>
            {items.map((item, index) => (
                <div
                    key={index}
                    style={{ '--delay': `${index * SLOT_SECONDS}s` }}
                    className={cn(
                        'col-start-1 row-start-1 flex h-5 min-w-0 items-center [animation-delay:var(--delay)] [animation-fill-mode:backwards]',
                        ANIMATIONS[items.length],
                        'motion-reduce:animate-none',
                        { 'motion-reduce:hidden': index > 0 },
                    )}
                >
                    {item}
                </div>
            ))}
        </div>
    );
};

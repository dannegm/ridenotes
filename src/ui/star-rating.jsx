import { Star } from 'lucide-react';
import { cn } from '@/helpers/utils';

const STARS = [1, 2, 3, 4, 5];
const STEP = 0.5;
const MIN = 0.5;
const MAX = 5;

const clamp = value => Math.min(MAX, Math.max(MIN, value));

const getFill = (value, star) => Math.min(1, Math.max(0, Math.round((value - (star - 1)) / STEP) * STEP));

const StarShape = ({ fill, className }) => (
    <span className={cn('relative inline-flex shrink-0 [&_svg]:size-full', className)} style={{ '--fill': `${fill * 100}%` }}>
        <Star className='text-muted-foreground/30' />
        <Star className='absolute inset-0 fill-amber-400 text-amber-400 [clip-path:inset(0_calc(100%-var(--fill))_0_0)]' />
    </span>
);

export const StarRating = ({ value, onChange, className, starClassName = 'size-11' }) => {
    const setFromPointer = event => {
        const rect = event.currentTarget.getBoundingClientRect();
        const ratio = (event.clientX - rect.left) / rect.width;
        onChange(clamp(Math.ceil(ratio * MAX * 2) / 2));
    };

    const handlePointerDown = event => {
        event.currentTarget.setPointerCapture(event.pointerId);
        setFromPointer(event);
    };

    const handlePointerMove = event => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) setFromPointer(event);
    };

    const handleKeyDown = event => {
        const direction = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
        if (!direction) return;
        event.preventDefault();
        onChange(clamp((value || 0) + direction * STEP));
    };

    return (
        <div
            role='slider'
            tabIndex={0}
            aria-label='Calificación'
            aria-valuemin={MIN}
            aria-valuemax={MAX}
            aria-valuenow={value || undefined}
            aria-valuetext={value ? `${value} de 5 estrellas` : 'Sin calificar'}
            data-no-drawer-drag
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onKeyDown={handleKeyDown}
            className={cn('flex w-fit cursor-pointer touch-none gap-2 rounded-xl outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50', className)}
        >
            {STARS.map(star => (
                <StarShape key={star} fill={getFill(value, star)} className={starClassName} />
            ))}
        </div>
    );
};

export const StarDisplay = ({ value, className }) => (
    <span className={cn('inline-flex gap-0.5', className)} role='img' aria-label={`${value} de 5 estrellas`}>
        {STARS.map(star => (
            <StarShape key={star} fill={getFill(Number(value), star)} className='size-3.5' />
        ))}
    </span>
);

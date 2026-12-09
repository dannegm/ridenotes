import { useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { LoaderCircle, Send, Dices, SquarePen, Star } from 'lucide-react';
import { toast } from 'sonner';
import { DriverAvatar } from '@/components/drivers/driver-avatar';
import { Button } from '@/ui/button';
import {
    Drawer,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from '@/ui/drawer';
import { StarRating } from '@/ui/star-rating';
import { Textarea } from '@/ui/textarea';
import { evaluateMutation } from '@/queries/drivers';
import { MAX_COMMENT_LENGTH, QUICK_EXTRAS, QUICK_FEATURED, STAR_LABELS } from '@/constants/drivers';
import { getCarLabel } from '@/helpers/drivers';
import { cn } from '@/helpers/utils';

const RatingPanel = ({ stars, onChange }) => (
    <div className='flex flex-col items-center gap-2 rounded-2xl bg-muted/50 py-3'>
        <StarRating value={stars} onChange={onChange} starClassName='size-9' className='gap-1.5' />
        <p
            className={cn('h-5 text-sm font-medium text-muted-foreground', {
                'text-primary': stars > 0,
            })}
        >
            {stars > 0
                ? `${stars.toFixed(1)} · ${STAR_LABELS[Math.ceil(stars) - 1]}`
                : 'Selecciona calificación'}
        </p>
    </div>
);

const QUICK_COUNT = 3;

const pickRandom = (items, count) => [...items].sort(() => Math.random() - 0.5).slice(0, count);

const shuffleReviews = stars => {
    const level = stars > 0 ? Math.ceil(stars) : 0;
    const fit = pool => (level ? pool.filter(review => review.stars === level) : pool);
    const chosen = [...pickRandom(fit(QUICK_FEATURED), 1), ...pickRandom(fit(QUICK_EXTRAS), 2)];
    const rest = [...QUICK_FEATURED, ...QUICK_EXTRAS].filter(review => !chosen.includes(review));
    return [...chosen, ...pickRandom(rest, QUICK_COUNT - chosen.length)];
};

const QuickReviews = ({ reviews, onPick }) => (
    <div className='flex flex-col items-start gap-2'>
        {reviews.map(review => (
            <button
                key={review.text}
                type='button'
                onMouseDown={event => event.preventDefault()}
                onClick={() => onPick(review)}
                className='flex min-h-9 items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5 text-left text-sm transition-colors active:bg-muted [&>svg]:size-3.5 [&>svg]:shrink-0 [&>svg]:fill-amber-400 [&>svg]:text-amber-400'
            >
                {review.stars}
                <Star />
                {review.text}
            </button>
        ))}
    </div>
);

export const RateDrawer = ({ driverId, summary: currentSummary, onClose }) => {
    const queryClient = useQueryClient();
    const $lastId = useRef(driverId);
    const $lastSummary = useRef(currentSummary);
    if (driverId) $lastId.current = driverId;
    if (currentSummary) $lastSummary.current = currentSummary;
    const id = driverId ?? $lastId.current;
    const summary = currentSummary ?? $lastSummary.current;

    const [stars, setStars] = useState(0);
    const [comment, setComment] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [reviews, setReviews] = useState(() => shuffleReviews(0));
    const [shouldFocus, setShouldFocus] = useState(false);

    const { mutate, isPending } = useMutation(
        evaluateMutation({
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: ['drivers'] });
                toast.success('Calificación guardada');
                onClose();
            },
            onError: error => toast.error(error.message),
        }),
    );

    const handleOpenChange = open => {
        if (!open && !isPending) onClose();
    };

    const handleOpenChangeComplete = open => {
        if (open) return;
        setStars(0);
        setComment('');
        setIsEditing(false);
        setReviews(shuffleReviews(0));
    };

    const handleStars = value => {
        setStars(value);
        if (Math.ceil(value) !== Math.ceil(stars)) setReviews(shuffleReviews(value));
    };

    const handlePick = review => {
        setStars(review.stars);
        setComment(review.text);
        setIsEditing(true);
        setShouldFocus(false);
        setReviews(shuffleReviews(review.stars));
    };

    const car = summary && getCarLabel(summary);

    return (
        <Drawer
            open={!!driverId}
            onOpenChange={handleOpenChange}
            onOpenChangeComplete={handleOpenChangeComplete}
        >
            <DrawerContent
                initialFocus={false}
                overlayClassName='bg-black/50'
                className='h-[75dvh]'
            >
                <div className='flex min-h-0 flex-1 flex-col overflow-y-auto [&>*]:shrink-0'>
                    <DrawerHeader className='items-center gap-3 px-6 pt-1 pb-4 text-center'>
                        {summary && (
                            <DriverAvatar
                                driver={summary}
                                className='size-16 text-lg ring-4 ring-primary/10'
                            />
                        )}
                        <div className='flex max-w-full min-w-0 flex-col gap-0.5'>
                            <DrawerTitle className='truncate text-lg font-semibold'>
                                {summary ? summary.name : 'Conductor'}
                            </DrawerTitle>
                            {summary && (
                                <DrawerDescription className='truncate'>
                                    <span className='font-medium text-foreground/80'>
                                        {summary.plates}
                                    </span>
                                    {car && ` · ${car}`}
                                </DrawerDescription>
                            )}
                        </div>
                    </DrawerHeader>
                    <div className='flex flex-col gap-3 px-4 pb-4'>
                        <RatingPanel stars={stars} onChange={handleStars} />
                        {isEditing ? (
                            <Textarea
                                autoFocus={shouldFocus}
                                value={comment}
                                onChange={event => setComment(event.target.value)}
                                onBlur={() => !comment.trim() && setIsEditing(false)}
                                maxLength={MAX_COMMENT_LENGTH}
                                placeholder='Nota'
                                aria-label='Nota'
                                className='min-h-24 resize-none rounded-2xl bg-muted/30 p-4'
                            />
                        ) : (
                            <button
                                type='button'
                                onClick={() => {
                                    setShouldFocus(true);
                                    setIsEditing(true);
                                }}
                                className='flex h-12 w-full items-center gap-2 rounded-2xl bg-muted/30 px-4 text-left text-base text-muted-foreground transition-colors active:bg-muted [&>svg]:size-5 [&>svg]:shrink-0'
                            >
                                <SquarePen />
                                <span className={cn('truncate', { 'text-foreground': comment })}>
                                    {comment || 'Agregar nota'}
                                </span>
                            </button>
                        )}
                        <QuickReviews reviews={reviews} onPick={handlePick} />
                    </div>
                    <DrawerFooter className='flex-row gap-2 px-4 pt-0 pb-[calc(1rem+var(--safe-bottom))]'>
                        <Button
                            type='button'
                            variant='outline'
                            aria-label='Otras sugerencias'
                            className='size-12 shrink-0 rounded-2xl [&_svg]:size-5'
                            onMouseDown={event => event.preventDefault()}
                            onClick={() => setReviews(shuffleReviews(stars))}
                        >
                            <Dices />
                        </Button>
                        <Button
                            className='h-12 flex-1 gap-2 rounded-2xl text-base [&_svg]:size-5'
                            disabled={stars === 0 || isPending}
                            onClick={() =>
                                mutate({
                                    id,
                                    stars: Math.max(1, Math.floor(stars)),
                                    comment: comment.trim(),
                                })
                            }
                        >
                            {isPending ? <LoaderCircle className='animate-spin' /> : <Send />}
                            Calificar
                        </Button>
                    </DrawerFooter>
                </div>
            </DrawerContent>
        </Drawer>
    );
};

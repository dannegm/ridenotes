import { useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { LoaderCircle, Send } from 'lucide-react';
import { toast } from 'sonner';
import { DriverAvatar } from '@/components/drivers/driver-avatar';
import { Button } from '@/ui/button';
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '@/ui/drawer';
import { StarRating } from '@/ui/star-rating';
import { Textarea } from '@/ui/textarea';
import { evaluateMutation } from '@/queries/drivers';
import { MAX_COMMENT_LENGTH, STAR_LABELS } from '@/constants/drivers';
import { getCarLabel } from '@/helpers/drivers';
import { cn } from '@/helpers/utils';

const RatingPanel = ({ stars, onChange }) => (
    <div className='flex flex-col items-center gap-2 rounded-2xl bg-muted/50 py-4'>
        <StarRating value={stars} onChange={onChange} />
        <p className={cn('h-5 text-sm font-medium text-muted-foreground', { 'text-primary': stars > 0 })}>
            {stars > 0 ? `${stars.toFixed(1)} · ${STAR_LABELS[Math.ceil(stars) - 1]}` : 'Selecciona calificación'}
        </p>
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
    };

    const car = summary && getCarLabel(summary);

    return (
        <Drawer open={!!driverId} onOpenChange={handleOpenChange} onOpenChangeComplete={handleOpenChangeComplete}>
            <DrawerContent initialFocus={false} overlayClassName='bg-black/50'>
                <DrawerHeader className='items-center gap-3 px-6 pt-1 pb-4 text-center'>
                    {summary && <DriverAvatar driver={summary} className='size-16 text-lg ring-4 ring-primary/10' />}
                    <div className='flex max-w-full min-w-0 flex-col gap-0.5'>
                        <DrawerTitle className='truncate text-lg font-semibold'>
                            {summary ? summary.name : 'Conductor'}
                        </DrawerTitle>
                        {summary && (
                            <DrawerDescription className='truncate'>
                                <span className='font-medium text-foreground/80'>{summary.plates}</span>
                                {car && ` · ${car}`}
                            </DrawerDescription>
                        )}
                    </div>
                </DrawerHeader>
                <div className='flex min-h-0 flex-col gap-3 overflow-y-auto px-4 pb-4'>
                    <RatingPanel stars={stars} onChange={setStars} />
                    <Textarea
                        value={comment}
                        onChange={event => setComment(event.target.value)}
                        maxLength={MAX_COMMENT_LENGTH}
                        placeholder='Nota'
                        aria-label='Nota'
                        className='min-h-24 resize-none rounded-2xl bg-muted/30 p-4'
                    />
                </div>
                <DrawerFooter className='px-4 pt-0 pb-[calc(1rem+env(safe-area-inset-bottom))]'>
                    <Button
                        className='h-12 gap-2 rounded-2xl text-base [&_svg]:size-5'
                        disabled={stars === 0 || isPending}
                        onClick={() => mutate({ id, stars: Math.max(1, Math.floor(stars)), comment: comment.trim() })}
                    >
                        {isPending ? <LoaderCircle className='animate-spin' /> : <Send />}
                        Calificar
                    </Button>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
};

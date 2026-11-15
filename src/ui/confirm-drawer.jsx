import { LoaderCircle, Trash2 } from 'lucide-react';
import { Button } from '@/ui/button';
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '@/ui/drawer';

export const ConfirmDrawer = ({ open, onOpenChange, title, description, confirmLabel, isPending, onConfirm }) => (
    <Drawer open={open} onOpenChange={next => !isPending && onOpenChange(next)}>
        <DrawerContent initialFocus={false} overlayClassName='bg-black/50'>
            <DrawerHeader className='items-center gap-2 px-6 pt-1 pb-4 text-center'>
                <span className='flex-center mb-1 size-12 rounded-full bg-destructive/10 text-destructive [&>svg]:size-6'>
                    <Trash2 />
                </span>
                <DrawerTitle className='text-lg font-semibold'>{title}</DrawerTitle>
                <DrawerDescription>{description}</DrawerDescription>
            </DrawerHeader>
            <DrawerFooter className='px-4 pt-0 pb-[calc(1rem+env(safe-area-inset-bottom))]'>
                <Button
                    className='h-12 gap-2 rounded-2xl bg-destructive text-base text-white hover:bg-destructive/90 [&_svg]:size-5'
                    disabled={isPending}
                    onClick={onConfirm}
                >
                    {isPending && <LoaderCircle className='animate-spin' />}
                    {confirmLabel}
                </Button>
                <Button
                    variant='outline'
                    className='h-12 rounded-2xl text-base'
                    disabled={isPending}
                    onClick={() => onOpenChange(false)}
                >
                    Cancelar
                </Button>
            </DrawerFooter>
        </DrawerContent>
    </Drawer>
);

import { Link } from '@tanstack/react-router';
import { Button } from '@/ui/button';

export const NotFoundPage = () => (
    <main className='flex min-h-dvh flex-col items-center justify-center gap-4 p-6'>
        <h1 className='text-2xl font-semibold'>Página no encontrada</h1>
        <Button size='lg' className='h-11 px-4' render={<Link to='/' />}>
            Volver al inicio
        </Button>
    </main>
);

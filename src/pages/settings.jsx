import { AppSection } from '@/components/settings/app-section';

export const SettingsPage = () => (
    <div className='flex flex-col gap-8 px-4 pt-4 pb-[calc(2rem+env(safe-area-inset-bottom))]'>
        <h2 className='text-xl font-semibold'>Ajustes</h2>
        <AppSection />
    </div>
);

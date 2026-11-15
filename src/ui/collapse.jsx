import { cn } from '@/helpers/utils';

export const Collapse = ({ open, className, children }) => (
    <div
        className={cn(
            'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
            { 'grid-rows-[1fr] opacity-100': open, 'grid-rows-[0fr] opacity-0': !open },
            className,
        )}
    >
        <div className='min-h-0 overflow-hidden'>{children}</div>
    </div>
);

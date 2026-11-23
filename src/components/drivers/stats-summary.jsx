import { useQuery } from '@tanstack/react-query';
import { PLATFORMS } from '@/constants/drivers';
import { formatRating } from '@/helpers/drivers';
import { statsQuery } from '@/queries/drivers';

const Tile = ({ label, value, color }) => (
    <div className='flex flex-col gap-0.5 rounded-xl border border-border bg-card px-3 py-2'>
        <span className='flex items-center gap-1.5 text-[0.6875rem] text-muted-foreground'>
            {color && <span className='size-1.5 rounded-full bg-(--platform-color)' style={{ '--platform-color': color }} />}
            {label}
        </span>
        <span className='text-base leading-tight font-semibold'>{value ?? '–'}</span>
    </div>
);

export const StatsSummary = () => {
    const { data } = useQuery(statsQuery());

    return (
        <div className='mb-3 grid grid-cols-3 gap-2'>
            <Tile label='Choferes' value={data?.drivers} />
            {Object.entries(PLATFORMS).map(([key, { label, color }]) => (
                <Tile
                    key={key}
                    label={`${label} ★`}
                    color={color}
                    value={formatRating(data?.platforms?.[key]?.internal_rating)}
                />
            ))}
        </div>
    );
};

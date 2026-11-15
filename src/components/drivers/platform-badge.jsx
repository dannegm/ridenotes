import { Badge } from '@/ui/badge';
import { PLATFORMS } from '@/constants/drivers';

export const PlatformBadge = ({ platform, className }) => {
    const info = PLATFORMS[platform];
    if (!info) return null;

    return (
        <Badge variant='platform' className={className} style={{ '--platform-color': info.color }}>
            {info.label}
        </Badge>
    );
};

import { format, formatDistanceToNowStrict } from 'date-fns';
import { es } from 'date-fns/locale';

export const formatRating = value => (value == null ? null : Number(value).toFixed(2));

export const getInitials = name =>
    name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word[0])
        .join('')
        .toUpperCase();

export const getCarLabel = driver => [driver.brand, driver.model].filter(Boolean).join(' ');

export const hasEvaluations = driver => Number(driver.internal_rating) > 0;

export const formatTimes = count => (count === 1 ? '1 vez' : `${count} veces`);

export const hasComment = comment => !!comment && comment !== '--';

export const formatRelative = date => `hace ${formatDistanceToNowStrict(new Date(date), { locale: es })}`;

export const formatDate = date => format(new Date(date), "d MMM yyyy, HH:mm", { locale: es });

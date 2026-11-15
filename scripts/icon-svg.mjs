// The header badge (app-shell.jsx): indigo-400 → indigo-600 diagonal gradient, white lucide
// Car tilted -6°. `radius` 0 = full-bleed square (iOS and maskable icons: the OS applies
// its own shape, and transparency would turn black on iOS); > 0 = rounded tile.
const CAR = [
    '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/>',
    '<circle cx="7" cy="17" r="2"/>',
    '<path d="M9 17h6"/>',
    '<circle cx="17" cy="17" r="2"/>',
].join('');

export const buildTile = ({ size, radius, book }) => {
    const scale = (size * book) / 24;
    return `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#818cf8"/><stop offset="1" stop-color="#4f46e5"/></linearGradient></defs><rect width="${size}" height="${size}" rx="${radius}" fill="url(#g)"/><g transform="translate(${size / 2} ${size / 2}) rotate(-6) scale(${scale}) translate(-12 -12)" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${CAR}</g>`;
};

export const buildSvg = options =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${options.size} ${options.size}">${buildTile(options)}</svg>`;

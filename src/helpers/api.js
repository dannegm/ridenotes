const API_URL = import.meta.env.VITE_API_URL || 'https://endpoints.hckr.mx/ridenotes';
const API_KEY = import.meta.env.VITE_API_KEY;

export class ApiError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

export const request = async (path, { method = 'GET', body } = {}) => {
    const response = await fetch(`${API_URL}${path}`, {
        method,
        headers: {
            'x-dnn-apikey': API_KEY,
            ...(body && { 'Content-Type': 'application/json' }),
        },
        body: body && JSON.stringify(body),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) throw new ApiError(response.status, data?.error ?? 'Algo salió mal.');
    return data;
};

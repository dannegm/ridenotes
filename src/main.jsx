import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';

import { router } from '@/router';
import { registerServiceWorker } from '@/helpers/pwa';
import { settings } from '@/helpers/settings';
import './css/index.css';

settings.registerDevTools();

registerServiceWorker();

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <RouterProvider router={router} />
    </StrictMode>,
);

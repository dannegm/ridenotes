import { createRootRoute, createRoute, createRouter, Outlet } from '@tanstack/react-router';
import { Providers } from '@/providers/providers';
import { AppShell } from '@/components/layout/app-shell';
import { HomePage } from '@/pages/home';
import { SettingsPage } from '@/pages/settings';
import { NotFoundPage } from '@/pages/not-found';

const rootRoute = createRootRoute({
    component: () => (
        <Providers>
            <Outlet />
        </Providers>
    ),
    notFoundComponent: NotFoundPage,
});

const shellRoute = createRoute({ getParentRoute: () => rootRoute, id: 'shell', component: AppShell });

const homeRoute = createRoute({ getParentRoute: () => shellRoute, path: '/', component: HomePage });

const settingsRoute = createRoute({ getParentRoute: () => shellRoute, path: '/settings', component: SettingsPage });

const routeTree = rootRoute.addChildren([shellRoute.addChildren([homeRoute, settingsRoute])]);

export const router = createRouter({ routeTree });

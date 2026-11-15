import { createRootRoute, createRoute, createRouter, Outlet } from '@tanstack/react-router';
import { Providers } from '@/providers/providers';
import { AppShell } from '@/components/layout/app-shell';
import { HomePage } from '@/pages/home';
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

const routeTree = rootRoute.addChildren([shellRoute.addChildren([homeRoute])]);

export const router = createRouter({ routeTree });

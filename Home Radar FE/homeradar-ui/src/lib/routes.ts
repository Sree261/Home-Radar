// src/lib/routes.ts
export const ROUTES = {
    // Public routes
    LANDING: '/',
    LOGIN: '/login',
    REGISTER: '/register',

    // Protected routes
    ANALYZE: '/analyze',
    HISTORY: '/history',
    PROFILE: '/profile',
} as const;

export type RouteKey = keyof typeof ROUTES;
export type RoutePath = typeof ROUTES[RouteKey];

export const PROTECTED_ROUTES: RoutePath[] = [
    ROUTES.ANALYZE,
    ROUTES.HISTORY,
    ROUTES.PROFILE,
];

export const PUBLIC_ROUTES: RoutePath[] = [
    ROUTES.LANDING,
    ROUTES.LOGIN,
    ROUTES.REGISTER,
];

export function isProtectedRoute(path: string): boolean {
    return PROTECTED_ROUTES.some(route => path.startsWith(route));
}

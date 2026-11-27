import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider, createRouter, createRootRoute, createRoute, Outlet } from '@tanstack/react-router';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { SetupPage } from '@/pages/SetupPage';
import { MatchPage } from '@/pages/MatchPage';
import { SummaryPage } from '@/pages/SummaryPage';
import { HistoryPage } from '@/pages/HistoryPage';
import { MatchDetailPage } from '@/pages/MatchDetailPage';
import { AdminPage } from '@/pages/AdminPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 10,
    },
  },
});

const rootRoute = createRootRoute({
  component: () => (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <ToastContainer
        position="bottom-center"
        autoClose={1600}
        limit={2}
        hideProgressBar
        newestOnTop
        closeOnClick
        theme="light"
      />
    </QueryClientProvider>
  ),
  notFoundComponent: () => {
    return (
      <div className="flex min-h-screen items-center justify-center bg-offwhite p-6 text-center">
        <div>
          <p className="text-lg font-bold text-ink">Page not found</p>
          <a href="/" className="mt-2 inline-block text-sm font-semibold text-forest underline">
            Back to setup
          </a>
        </div>
      </div>
    );
  },
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: SetupPage,
});

const matchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/match',
  component: MatchPage,
});

const summaryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/summary',
  component: SummaryPage,
});

const historyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/history',
  component: HistoryPage,
});

const matchDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/history/$matchId',
  component: MatchDetailPage,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: AdminPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  matchRoute,
  summaryRoute,
  historyRoute,
  matchDetailRoute,
  adminRoute,
]);

export const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export function App() {
  return <RouterProvider router={router} />;
}

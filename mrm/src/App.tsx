import 'bootstrap/dist/css/bootstrap.min.css';
import './App.scss';
import './index.css';

import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import ProtectedRoute from '@/components/ProtectedRoute';
import ErrorPage from '@/ErrorPage.tsx';
import Acceptable, { loader as acceptableLoader } from '@/screens/Acceptabe-use';
import Cookies, { loader as cookiesLoader } from '@/screens/Cookies';
import Create, { loader as createLoader } from '@/screens/Create';
import FlowBuilder, { loader as flowBuilderLoader } from '@/screens/FlowBuilder.tsx';
import FlowBuilderRoot, { loader as flowBuilderRootLoader } from '@/screens/FlowBuilderRoot.tsx';
import ForgotPassword, { loader as forgotpasswordLoader } from '@/screens/ForgotPassword';
import Home, { loader as homeLoader } from '@/screens/Home';
import Login, { loader as loginLoader } from '@/screens/Login';
import Logout, { loader as logoutLoader } from '@/screens/Logout';
import Preview, { loader as previewLoader } from '@/screens/Preview';
import Privacy, { loader as privacyLoader } from '@/screens/Privacy';
import Profile, { loader as profileLoader } from '@/screens/Profile';
import Returns, { loader as returnsLoader } from '@/screens/Returns';
import Root, { loader as rootLoader } from '@/screens/Root';
import Settings, { loader as settingsLoader } from '@/screens/Settings';
import Signup, { loader as signupLoader } from '@/screens/Signup';
import Terms, { loader as termsLoader } from '@/screens/Terms';
import ViewTemplates from '@/screens/ViewTemplates';
import { ReactFlowProvider } from '@xyflow/react';
import React from 'react';
import SleekplanWidget from './components/SleekplanWidget';
import { AuthProvider } from './contexts/authContext';
import Analytics from './screens/Analytics';
import Billing from './screens/Billing';
import { loader as createBrandLoader } from './screens/Brand';
import AddOwnAgentId from './screens/Brand/AddOwnAgentId';
import AgentCreation from './screens/Brand/AgentCreation';
import BrandAgentCreation from './screens/Brand/BrandAgentCreation';
import BrandDashboard from './screens/Brand/BrandDashboard';
import ResetPassword, { loader as resetPasswordLoader } from './screens/ResetPassword';
import Subscription from './screens/Subscription';
import Wallet from './screens/Wallet';

import CampaignRoutes from '@/features/campaigns/routes/campaignRoutes';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import queryClient from './utils/queryClient';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Root />,
    errorElement: <ErrorPage />,
    loader: rootLoader,
    children: [
      {
        path: '/',
        element: <Home />,
        loader: homeLoader,
      },
      {
        path: '/login',
        element: <Login />,
        loader: loginLoader,
      },
      {
        path: '/settings',
        element: (
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        ),
        loader: settingsLoader,
      },
      {
        path: '/logout',
        element: <Logout />,
        loader: logoutLoader,
      },
      {
        path: '/signup',
        element: <Signup />,
        loader: signupLoader,
      },
      {
        path: '/profile',
        element: <Profile />,
        loader: profileLoader,
      },
      {
        path: '/forgot-password',
        element: <ForgotPassword />,
        loader: forgotpasswordLoader,
      },
      {
        path: '/reset-password',
        element: <ResetPassword />,
        loader: resetPasswordLoader,
      },
      {
        path: '/brand',
        element: (
          <ProtectedRoute>
            <BrandDashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: '/studio',
        element: <Create />,
        loader: createLoader,
      },
      {
        path: '/privacy',
        element: <Privacy />,
        loader: privacyLoader,
      },
      {
        path: '/terms',
        element: <Terms />,
        loader: termsLoader,
      },
      {
        path: '/cookies',
        element: <Cookies />,
        loader: cookiesLoader,
      },
      {
        path: '/returns',
        element: <Returns />,
        loader: returnsLoader,
      },
      {
        path: '/acceptable-use',
        element: <Acceptable />,
        loader: acceptableLoader,
      },
      {
        path: '/design/view-templates',
        element: (
          <ProtectedRoute>
            <ViewTemplates type="design" />
          </ProtectedRoute>
        ),
      },
      {
        path: '/campaign/view-templates',
        element: (
          <ProtectedRoute>
            <ViewTemplates type="campaign" />
          </ProtectedRoute>
        ),
      },
      {
        path: '/analytics',
        element: (
          <ProtectedRoute>
            <Analytics />
          </ProtectedRoute>
        ),
      },
      {
        path: '/billing',
        element: (
          <ProtectedRoute>
            <Billing />
          </ProtectedRoute>
        ),
      },
      {
        path: '/subscription',
        element: (
          <ProtectedRoute>
            <Subscription />
          </ProtectedRoute>
        ),
      },
      {
        path: '/wallet',
        element: (
          <ProtectedRoute>
            <Wallet />
          </ProtectedRoute>
        ),
      },
      {
        path: '/brand/add-own-agent-id',
        element: (
          <ProtectedRoute>
            <AddOwnAgentId />
          </ProtectedRoute>
        ),
      },
      {
        path: '/brand/create-brand-agent',
        element: (
          <ProtectedRoute>
            <BrandAgentCreation />
          </ProtectedRoute>
        ),
        loader: createBrandLoader,
      },
      {
        path: '/brand/create-agent',
        element: (
          <ProtectedRoute>
            <AgentCreation />
          </ProtectedRoute>
        ),
        loader: createBrandLoader,
      },
    ],
  },
  {
    path: '/flowBuilder',
    element: <FlowBuilderRoot />,
    loader: flowBuilderRootLoader,
    children: [
      {
        path: '/flowBuilder/:id/edit',
        element: (
          <ReactFlowProvider>
            <FlowBuilder />
          </ReactFlowProvider>
        ),
        loader: flowBuilderLoader,
      },
    ],
  },
  {
    path: '/s/:id/',
    element: <Preview designId=":id" />,
    loader: previewLoader,
  },
  {
    path: '/campaign',
    element: (
      <ProtectedRoute>
        <Root />
      </ProtectedRoute>
    ),
    children: CampaignRoutes,
  },
]);

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="App">
        <AuthProvider>
          <React.Suspense fallback={<div>Loading...</div>}>
            <SleekplanWidget />
            <RouterProvider router={router} />
          </React.Suspense>
        </AuthProvider>
      </div>
      {process.env.NODE_ENV === 'development' && (
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
      )}
    </QueryClientProvider>
  );
}

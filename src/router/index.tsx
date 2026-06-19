import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { AllJobsPage } from '@/pages/AllJobsPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { CalendarPage } from '@/pages/CalendarPage'
import { ShiftEntryPage } from '@/pages/ShiftEntryPage'
import { JobSetupPage } from '@/pages/JobSetupPage'
import { SettingsPage } from '@/pages/SettingsPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <Navigate to="/jobs" replace /> },
      { path: 'jobs', element: <AllJobsPage /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'calendar', element: <CalendarPage /> },
      { path: 'shift/:jobId', element: <ShiftEntryPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'settings/job/:jobId', element: <JobSetupPage /> },
    ],
  },
])

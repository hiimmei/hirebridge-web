import { createBrowserRouter } from 'react-router-dom';
import ProtectedRoute from '@/auth/ProtectedRoute';
import PublicLayout from '@/layouts/PublicLayout';
import DashboardLayout from '@/layouts/DashboardLayout';
import NotFoundPage from '@/pages/NotFoundPage';
import ForbiddenPage from '@/pages/ForbiddenPage';
import HomePage from '@/features/home/pages/HomePage';
import JobListPage from '@/features/jobs/pages/JobListPage';
import JobDetailPage from '@/features/jobs/pages/JobDetailPage';
import CompanyPage from '@/features/jobs/pages/CompanyPage';
import LoginPage from '@/features/auth/pages/LoginPage';
import RegisterPage from '@/features/auth/pages/RegisterPage';
import ForgotPasswordPage from '@/features/auth/pages/ForgotPasswordPage';
import CandidateDashboardPage from '@/features/candidate/pages/CandidateDashboardPage';
import CandidateProfilePage from '@/features/candidate/pages/CandidateProfilePage';
import AssessmentListPage from '@/features/assessment/pages/AssessmentListPage';
import AssessmentTakePage from '@/features/assessment/pages/AssessmentTakePage';
import MyApplicationsPage from '@/features/applications/pages/MyApplicationsPage';
import ApplicationDetailPage from '@/features/applications/pages/ApplicationDetailPage';
import SavedJobsPage from '@/features/jobs/pages/SavedJobsPage';
import SkillGapPage from '@/features/jobs/pages/SkillGapPage';
import EmployerDashboardPage from '@/features/employer/pages/EmployerDashboardPage';
import CompanyProfilePage from '@/features/employer/pages/CompanyProfilePage';
import EmployerJobsPage from '@/features/employer/pages/EmployerJobsPage';
import JobFormPage from '@/features/employer/pages/JobFormPage';
import ApplicantsPage from '@/features/applications/pages/ApplicantsPage';
import ConsultantDashboardPage from '@/features/consultant/pages/ConsultantDashboardPage';
import ApprovalQueuePage from '@/features/consultant/pages/ApprovalQueuePage';
import ReferralPage from '@/features/consultant/pages/ReferralPage';
import AdminDashboardPage from '@/features/admin/pages/AdminDashboardPage';
import UserManagementPage from '@/features/admin/pages/UserManagementPage';
import CatalogPage from '@/features/admin/pages/CatalogPage';
import QuestionBankPage from '@/features/admin/pages/QuestionBankPage';
import NotificationsPage from '@/features/notifications/pages/NotificationsPage';

// Bảng route: sửa/thêm route ở đây. Mỗi nhóm bọc bởi ProtectedRoute theo vai trò (FR-AUTH-03).
const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/jobs', element: <JobListPage /> },
      { path: '/jobs/:id', element: <JobDetailPage /> },
      { path: '/companies/:id', element: <CompanyPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      { path: '/403', element: <ForbiddenPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    element: <ProtectedRoute roles={['candidate']} />,
    children: [{ element: <DashboardLayout />, children: [
      { path: '/candidate', element: <CandidateDashboardPage /> },
      { path: '/candidate/profile', element: <CandidateProfilePage /> },
      { path: '/candidate/assessments', element: <AssessmentListPage /> },
      { path: '/candidate/assessments/:id', element: <AssessmentTakePage /> },
      { path: '/candidate/applications', element: <MyApplicationsPage /> },
      { path: '/candidate/applications/:id', element: <ApplicationDetailPage /> },
      { path: '/candidate/saved', element: <SavedJobsPage /> },
      { path: '/candidate/skill-gap/:jobId', element: <SkillGapPage /> },
    ] }],
  },
  {
    element: <ProtectedRoute roles={['employer']} />,
    children: [{ element: <DashboardLayout />, children: [
      { path: '/employer', element: <EmployerDashboardPage /> },
      { path: '/employer/company', element: <CompanyProfilePage /> },
      { path: '/employer/jobs', element: <EmployerJobsPage /> },
      { path: '/employer/jobs/new', element: <JobFormPage /> },
      { path: '/employer/jobs/:id/edit', element: <JobFormPage /> },
      { path: '/employer/jobs/:id/applicants', element: <ApplicantsPage /> },
    ] }],
  },
  {
    element: <ProtectedRoute roles={['consultant']} />,
    children: [{ element: <DashboardLayout />, children: [
      { path: '/consultant', element: <ConsultantDashboardPage /> },
      { path: '/consultant/approvals', element: <ApprovalQueuePage /> },
      { path: '/consultant/referrals', element: <ReferralPage /> },
    ] }],
  },
  {
    element: <ProtectedRoute roles={['admin']} />,
    children: [{ element: <DashboardLayout />, children: [
      { path: '/admin', element: <AdminDashboardPage /> },
      { path: '/admin/users', element: <UserManagementPage /> },
      { path: '/admin/catalog', element: <CatalogPage /> },
      { path: '/admin/questions', element: <QuestionBankPage /> },
    ] }],
  },
  {
    element: <ProtectedRoute />,
    children: [{ element: <DashboardLayout />, children: [
      { path: '/notifications', element: <NotificationsPage /> },
    ] }],
  },
]);

export default router;

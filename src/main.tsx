import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Routes, Route, useLocation } from 'react-router';
import { ClerkProvider } from '@clerk/clerk-react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { CMSProvider } from '@/contexts/CMSContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import ScrollToTop from '@/components/ScrollToTop';
import { ADMIN_LOGIN_PATH } from '@/lib/auth';
import './index.css';
import App from './App.tsx';

// Public pages
import AboutPage from './pages/AboutPage.tsx';
import OurWorkPage from './pages/OurWorkPage.tsx';
import WorkDetailPage from './pages/WorkDetailPage.tsx';
import CampaignsPage from './pages/CampaignsPage.tsx';
import CampaignDetailPage from './pages/CampaignDetailPage.tsx';
import DonateCheckoutPage from './pages/DonateCheckoutPage.tsx';
import DonateSuccessPage from './pages/DonateSuccessPage.tsx';
import DonateCallbackPage from './pages/DonateCallbackPage.tsx';
import StoriesPage from './pages/StoriesPage.tsx';
import ArticleDetailPage from './pages/ArticleDetailPage.tsx';
import VideosPage from './pages/VideosPage.tsx';
import TeleHealthPage from './pages/TeleHealthPage.tsx';
import ResearchPage from './pages/ResearchPage.tsx';
import SectionPostDetailPage from './pages/SectionPostDetailPage.tsx';
import TeamPage from './pages/TeamPage.tsx';
import TeamMemberPage from './pages/TeamMemberPage.tsx';
import ContactPage from './pages/ContactPage.tsx';
import SearchPage from './pages/SearchPage.tsx';
import TopicsPage from './pages/TopicsPage.tsx';
import TopicDetailPage from './pages/TopicDetailPage.tsx';
import LocationsPage from './pages/LocationsPage.tsx';
import LocationDetailPage from './pages/LocationDetailPage.tsx';
import OutreachPage from './pages/OutreachPage.tsx';

// Admin pages
import AdminLoginCustom from './pages/admin/AdminLoginCustom.tsx';
import AdminSsoCallback from './pages/admin/AdminSsoCallback.tsx';
import AdminLogout from './pages/admin/AdminLogout.tsx';
import MainLayout from './components/admin/layout/MainLayout.tsx';
import Dashboard from './pages/admin/Dashboard.tsx';
import ArticlesList from './pages/admin/ArticlesList.tsx';
import ArticleEditor from './pages/admin/ArticleEditor.tsx';
import PatientStories from './pages/admin/PatientStories.tsx';
import Videos from './pages/admin/Videos.tsx';
import WorksAdmin from './pages/admin/Works.tsx';
import WorkEditor from './pages/admin/WorkEditor.tsx';
import Reports from './pages/admin/Reports.tsx';
import StaticPages from './pages/admin/StaticPages.tsx';
import MediaLibrary from './pages/admin/MediaLibrary.tsx';
import Galleries from './pages/admin/Galleries.tsx';
import TeamMembers from './pages/admin/TeamMembers.tsx';
import TeamMemberEditor from './pages/admin/TeamMemberEditor.tsx';
import AdminUsers from './pages/admin/AdminUsers.tsx';
import Topics from './pages/admin/Topics.tsx';
import FaqAdmin from './pages/admin/Faq.tsx';
import TeamDepartments from './pages/admin/TeamDepartments.tsx';
import Locations from './pages/admin/Locations.tsx';
import Categories from './pages/admin/Categories.tsx';
import DonationPackages from './pages/admin/DonationPackages.tsx';
import Donations from './pages/admin/Donations.tsx';
import Payments from './pages/admin/Payments.tsx';
import ContactSubmissions from './pages/admin/ContactSubmissions.tsx';
import OutreachRequests from './pages/admin/OutreachRequests.tsx';
import Settings from './pages/admin/Settings.tsx';
import SettingsRoles from './pages/admin/SettingsRoles.tsx';
import SettingsFooter from './pages/admin/SettingsFooter.tsx';
import SettingsPayments from './pages/admin/SettingsPayments.tsx';
import AboutPageEditor from './pages/admin/AboutPageEditor.tsx';
import ContactPageEditor from './pages/admin/ContactPageEditor.tsx';
import HomePageEditor from './pages/admin/HomePageEditor.tsx';
import PartnersPage from './pages/admin/PartnersPage.tsx';
import AuditLog from './pages/admin/AuditLog.tsx';
import Campaigns from './pages/admin/Campaigns.tsx';
import CampaignEditor from './pages/admin/CampaignEditor.tsx';
import StoriesAdmin from './pages/admin/StoriesPage.tsx';
import StoryEditor from './pages/admin/StoryEditor.tsx';
import SectionPostsAdmin from './pages/admin/SectionPostsAdmin.tsx';
import SectionPostEditor from './pages/admin/SectionPostEditor.tsx';
import ResearchAdmin from './pages/admin/ResearchAdmin.tsx';
import ResearchEditor from './pages/admin/ResearchEditor.tsx';
import TeamMemberResearchPage from './pages/TeamMemberResearchPage.tsx';
import StoryTypes from './pages/admin/StoryTypes.tsx';

function DonateCheckoutRedirect() {
  const location = useLocation();
  return <Navigate to={`/donate${location.search}`} replace />;
}

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(document.getElementById('root')!).render(
  <ClerkProvider
    publishableKey={clerkPubKey || ''}
    signInUrl={ADMIN_LOGIN_PATH}
    signUpUrl={ADMIN_LOGIN_PATH}
    afterSignOutUrl={ADMIN_LOGIN_PATH}
  >
    <QueryClientProvider client={queryClient}>
      <CMSProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Toaster position="top-right" richColors />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<App />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/our-work" element={<OurWorkPage />} />
            <Route path="/our-work/:slug" element={<WorkDetailPage />} />
            <Route path="/campaigns" element={<CampaignsPage />} />
            <Route path="/campaigns/:slug" element={<CampaignDetailPage />} />
            <Route path="/donate" element={<DonateCheckoutPage />} />
            <Route path="/donate/checkout" element={<DonateCheckoutRedirect />} />
            <Route path="/donate/success" element={<DonateSuccessPage />} />
            <Route path="/donate/callback" element={<DonateCallbackPage />} />
            <Route path="/stories" element={<StoriesPage />} />
            <Route path="/stories/:slug" element={<ArticleDetailPage />} />
            <Route path="/videos" element={<VideosPage />} />
            <Route path="/telehealth" element={<TeleHealthPage />} />
            <Route path="/telehealth/:slug" element={<SectionPostDetailPage section="telehealth" />} />
            <Route path="/research" element={<ResearchPage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/team/:slug/research" element={<TeamMemberResearchPage />} />
            <Route path="/team/:slug" element={<TeamMemberPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/topics" element={<TopicsPage />} />
            <Route path="/topics/:slug" element={<TopicDetailPage />} />
            <Route path="/locations" element={<LocationsPage />} />
            <Route path="/locations/:slug" element={<LocationDetailPage />} />
            <Route path="/partner" element={<OutreachPage />} />
            <Route path="/outreach" element={<OutreachPage />} />

            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLoginCustom />} />
            <Route path="/admin/sso-callback" element={<AdminSsoCallback />} />
            <Route path="/admin/logout" element={<AdminLogout />} />
            <Route path="/admin" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
              <Route index element={<Dashboard />} />
              
              {/* Content Management */}
              <Route path="articles" element={<ArticlesList />} />
              <Route path="articles/new" element={<ArticleEditor />} />
              <Route path="articles/:id" element={<ArticleEditor />} />
              <Route path="patient-stories" element={<PatientStories />} />
              <Route path="stories" element={<StoriesAdmin />} />
              <Route path="story-types" element={<StoryTypes />} />
              <Route path="stories/new" element={<StoryEditor />} />
              <Route path="stories/:id/edit" element={<StoryEditor />} />
              <Route path="telehealth" element={<SectionPostsAdmin section="telehealth" />} />
              <Route path="telehealth/new" element={<SectionPostEditor section="telehealth" />} />
              <Route path="telehealth/:id/edit" element={<SectionPostEditor section="telehealth" />} />
              <Route path="research" element={<ResearchAdmin />} />
              <Route path="research/new" element={<ResearchEditor />} />
              <Route path="research/:id/edit" element={<ResearchEditor />} />
              <Route path="videos" element={<Videos />} />
              <Route path="works" element={<WorksAdmin />} />
              <Route path="works/new" element={<WorkEditor />} />
              <Route path="works/:id/edit" element={<WorkEditor />} />
              <Route path="reports" element={<Reports />} />
              <Route path="faq" element={<FaqAdmin />} />
              <Route path="pages" element={<StaticPages />} />
              <Route path="pages/home" element={<HomePageEditor />} />
              <Route path="pages/about" element={<AboutPageEditor />} />
              <Route path="pages/contact" element={<ContactPageEditor />} />
              <Route path="pages/partners" element={<PartnersPage />} />
              <Route path="campaigns" element={<Campaigns />} />
              <Route path="campaigns/new" element={<CampaignEditor />} />
              <Route path="campaigns/:id/edit" element={<CampaignEditor />} />
              <Route path="campaigns-list" element={<Campaigns />} />
              <Route path="campaigns-list/new" element={<CampaignEditor />} />
              <Route path="campaigns-list/:id/edit" element={<CampaignEditor />} />
              
              {/* Media Management */}
              <Route path="media" element={<MediaLibrary />} />
              <Route path="galleries" element={<Galleries />} />
              
              {/* People Management */}
              <Route path="team" element={<TeamMembers />} />
              <Route path="team/new" element={<TeamMemberEditor />} />
              <Route path="team/:id/edit" element={<TeamMemberEditor />} />
              <Route path="admin-users" element={<AdminUsers />} />
              
              {/* Taxonomy */}
              <Route path="topics" element={<Topics />} />
              <Route path="team-departments" element={<TeamDepartments />} />
              <Route path="locations" element={<Locations />} />
              <Route path="categories" element={<Categories />} />
              
              {/* Donations */}
              <Route path="donation-packages" element={<DonationPackages />} />
              <Route path="donations" element={<Donations />} />
              <Route path="payments" element={<Payments />} />
              
              {/* Requests */}
              <Route path="contact-submissions" element={<ContactSubmissions />} />
              <Route path="outreach-requests" element={<OutreachRequests />} />
              
              {/* System */}
              <Route path="settings" element={<Settings />} />
              <Route path="settings/payments" element={<SettingsPayments />} />
              <Route path="settings/roles" element={<SettingsRoles />} />
              <Route path="settings/footer" element={<SettingsFooter />} />
              <Route path="audit-log" element={<AuditLog />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CMSProvider>
    </QueryClientProvider>
  </ClerkProvider>,
);

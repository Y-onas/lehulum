/**
 * Public API Client for Frontend
 * Fetches data from backend API for public pages
 */

const API_BASE = import.meta.env.VITE_API_URL || '/api';

class PublicAPI {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || error.message || 'Request failed');
    }

    return response.json();
  }

  // Site Settings
  async getSiteSettings() {
    return this.request<{ data: any }>('/site-settings');
  }

  // Campaigns
  async getCampaigns(params?: { status?: string }) {
    const query = params ? `?${new URLSearchParams(params as any)}` : '';
    return this.request<{ data: any[] }>(`/campaigns${query}`);
  }

  async getCampaign(id: string) {
    return this.request<{ data: any }>(`/campaigns/${id}`);
  }

  // Articles
  async getArticles(params?: { status?: string; limit?: number }) {
    const query = params ? `?${new URLSearchParams(params as any)}` : '';
    return this.request<{ data: any[] }>(`/articles${query}`);
  }

  async getArticleBySlug(slug: string) {
    return this.request<{ data: any }>(`/articles/slug/${slug}`);
  }

  async getArticle(id: string) {
    return this.request<{ data: any }>(`/articles/${id}`);
  }

  // Stories
  async getStories(params?: { page?: number; limit?: number; status?: string }) {
    const query = params ? `?${new URLSearchParams(params as any)}` : '';
    return this.request<{ data: { items: any[] } }>(`/stories/public${query}`);
  }

  async getStoryBySlug(slug: string) {
    return this.request<{ data: any }>(`/stories/public/${slug}`);
  }

  // Tele Health
  async getTeleHealthPosts(params?: { page?: number; limit?: number }) {
    const query = params ? `?${new URLSearchParams(params as any)}` : '';
    return this.request<{ data: { items: any[] } }>(`/tele-health/public${query}`);
  }

  async getTeleHealthPost(slug: string) {
    return this.request<{ data: any }>(`/tele-health/public/${slug}`);
  }

  // Research
  async getResearchPosts(params?: { page?: number; limit?: number }) {
    const query = params ? `?${new URLSearchParams(params as Record<string, string>)}` : '';
    return this.request<{ data: { items: any[]; total: number } }>(`/research/public${query}`);
  }

  async getResearchByTeamMember(teamMemberIdOrSlug: string, params?: { page?: number; limit?: number }) {
    const query = params ? `?${new URLSearchParams(params as Record<string, string>)}` : '';
    return this.request<{ data: { items: any[]; teamMember: any; total: number } }>(
      `/research/public/by-team/${teamMemberIdOrSlug}${query}`
    );
  }

  async getResearchPost(slug: string) {
    return this.request<{ data: any }>(`/research/public/${slug}`);
  }

  // Works
  async getWorks(params?: { status?: string }) {
    const query = params ? `?${new URLSearchParams(params as any)}` : '';
    return this.request<{ data: any[] }>(`/works${query}`);
  }

  async getWork(id: string) {
    return this.request<{ data: any }>(`/works/${id}`);
  }

  // Team
  async getTeam() {
    return this.request<{ data: any[] }>('/team');
  }

  async getTeamDepartments() {
    return this.request<{ data: { items: any[] } }>('/team-departments');
  }

  async getTeamMember(id: string) {
    return this.request<{ data: any }>(`/team/${id}`);
  }

  // Videos
  async getVideos(params?: { featured?: boolean }) {
    const query = params ? `?${new URLSearchParams(params as any)}` : '';
    return this.request<{ data: any[] }>(`/videos${query}`);
  }

  // FAQ
  async getFaqItems() {
    return this.request<{ data: { items: any[] } }>('/faq');
  }

  // Partners
  async getPartners() {
    return this.request<{ data: { items: any[] } }>('/partners');
  }

  // Topics
  async getTopics() {
    return this.request<{ data: any[] }>('/topics');
  }

  async getTopic(id: string) {
    return this.request<{ data: any }>(`/topics/${id}`);
  }

  // Locations
  async getLocations() {
    return this.request<{ data: any[] }>('/locations');
  }

  async getLocation(id: string) {
    return this.request<{ data: any }>(`/locations/${id}`);
  }

  // Donation Packages
  async getDonationPackages(campaignId?: string) {
    const query = campaignId ? `?campaign_id=${campaignId}` : '';
    return this.request<{ data: any[] }>(`/donation-packages${query}`);
  }

  // Contact Form
  async submitContact(data: {
    fullName: string;
    email: string;
    phone?: string;
    reason?: string;
    message: string;
  }) {
    return this.request('/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Outreach Request
  async submitOutreach(data: {
    organization_name: string;
    contact_name: string;
    email: string;
    phone?: string;
    region?: string;
    request_type: string;
    message: string;
  }) {
    return this.request('/outreach-requests', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Search
  async search(query: string) {
    return this.request<{ data: any }>(`/search?q=${encodeURIComponent(query)}`);
  }
}

export const publicAPI = new PublicAPI();

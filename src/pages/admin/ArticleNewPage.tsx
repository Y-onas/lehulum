import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/lib/api-client";

export default function ArticleNewPage() {
  const navigate = useNavigate();
  const { getAuthToken, api } = useApi();

  // Fetch articles to find a draft or create new logic
  const { data: articlesData } = useQuery({
    queryKey: ['articles'],
    queryFn: async () => {
      const token = await getAuthToken();
      return api.getArticles(token!);
    },
  });

  useEffect(() => {
    if (articlesData) {
      const articles = (articlesData as any)?.data || [];
      // Find first draft or redirect to create new
      const draft = articles.find((a: any) => a.status === "draft");
      if (draft) {
        navigate(`/admin/articles/${draft.id}`);
      } else if (articles.length > 0) {
        // Redirect to first article for now
        navigate(`/admin/articles/${articles[0].id}`);
      }
    }
  }, [articlesData, navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-300 border-t-[#F5C400] mb-4"></div>
        <p className="text-gray-600">Creating new article...</p>
      </div>
    </div>
  );
}

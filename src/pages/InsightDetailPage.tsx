import { useParams } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';
import { ArticleDetailLayout } from '../components/insights/InsightsUI';

export const InsightDetailPage = () => {
  const { slug } = useParams<{ slug: string }>();

  return (
    <>
      <SEOHead
        title="NextLoop Insights Article"
        description="Engineering insights and technology briefings from NextLoop IT (Pvt) Ltd."
        path={`/insights/${slug || ''}`}
        type="article"
      />
      <ArticleDetailLayout article={null} />
    </>
  );
};

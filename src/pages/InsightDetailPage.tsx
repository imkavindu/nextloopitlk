import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';
import { ArticleDetailLayout } from '../components/insights/InsightsUI';
import { optimizeCloudinaryUrl } from '../lib/cloudinaryUrl';
import {
  fetchPublicPostBySlug,
  type PublicPostDetail,
  type PublicPostSummary,
} from '../lib/publicApi';

export const InsightDetailPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const wantPreview = searchParams.get('preview') === '1' || searchParams.get('preview') === 'true';

  const [post, setPost] = useState<PublicPostDetail | null>(null);
  const [related, setRelated] = useState<PublicPostSummary[]>([]);
  const [isPreview, setIsPreview] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    fetchPublicPostBySlug(slug, wantPreview)
      .then((res) => {
        if (!active) return;
        if (res) {
          setPost(res.post);
          setRelated(res.related);
          setIsPreview(res.isPreview);
        } else {
          setPost(null);
          setRelated([]);
          setIsPreview(false);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, wantPreview]);

  const jsonLd =
    post && !isPreview
      ? {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: post.seoTitle || post.title,
          description: post.metaDescription || post.excerpt,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt,
          author: {
            '@type': 'Person',
            name: post.authorName,
          },
          publisher: {
            '@type': 'Organization',
            name: 'NextLoop IT (Pvt) Ltd',
            url: 'https://www.nextloopit.com/',
          },
          ...(post.ogImageUrl || post.featuredImageUrl
            ? { image: optimizeCloudinaryUrl(post.ogImageUrl || post.featuredImageUrl, 'og') }
            : {}),
        }
      : null;

  return (
    <>
      <SEOHead
        title={post ? post.seoTitle || post.title : 'NextLoop Insights Article'}
        description={
          post
            ? post.metaDescription || post.excerpt
            : 'Engineering insights and technology briefings from NextLoop IT (Pvt) Ltd.'
        }
        path={`/insights/${slug || ''}`}
        type="article"
        image={optimizeCloudinaryUrl(post?.ogImageUrl || post?.featuredImageUrl, 'og') || null}
        jsonLd={jsonLd}
        noIndex={isPreview || !post}
      />
      <ArticleDetailLayout
        article={post}
        related={related}
        isPreview={isPreview}
        loading={loading}
      />
    </>
  );
};

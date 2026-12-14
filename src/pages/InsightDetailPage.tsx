import { useEffect, useState } from 'react';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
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

  if (!loading && post && slug && post.slug !== slug && !wantPreview) {
    return <Navigate to={`/insights/${post.slug}`} replace />;
  }

  const canonicalUrl = post
    ? post.canonicalUrl || `https://www.nextloopit.com/insights/${post.slug}`
    : null;
  const shouldNoIndex = Boolean(isPreview || !post || post.noIndex);

  const jsonLd =
    post && !shouldNoIndex
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.seoTitle || post.title,
            description: post.metaDescription || post.excerpt,
            datePublished: post.publishedAt,
            dateModified: post.updatedAt,
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': canonicalUrl,
            },
            author: {
              '@type': 'Person',
              name: post.authorName,
            },
            publisher: {
              '@type': 'Organization',
              name: 'NextLoop IT (Pvt) Ltd',
              url: 'https://www.nextloopit.com/',
              logo: {
                '@type': 'ImageObject',
                url: 'https://www.nextloopit.com/favicon.svg',
              },
            },
            ...(post.ogImageUrl || post.featuredImageUrl
              ? { image: optimizeCloudinaryUrl(post.ogImageUrl || post.featuredImageUrl, 'og') }
              : {}),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: 'https://www.nextloopit.com/',
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'NextLoop Insights',
                item: 'https://www.nextloopit.com/insights',
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: post.title,
                item: `https://www.nextloopit.com/insights/${post.slug}`,
              },
            ],
          },
        ]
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
        path={`/insights/${post?.slug || slug || ''}`}
        canonicalUrl={canonicalUrl}
        type="article"
        ogTitle={post?.ogTitle || post?.seoTitle || post?.title}
        ogDescription={post?.ogDescription || post?.metaDescription || post?.excerpt}
        image={optimizeCloudinaryUrl(post?.ogImageUrl || post?.featuredImageUrl, 'og') || null}
        jsonLd={jsonLd}
        noIndex={shouldNoIndex}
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

'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Calendar, Eye, ArrowLeft, Tag, Clock } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function ArticleDetailsPage() {
  const { slug } = useParams();
  const router = useRouter();

  const [article, setArticle] = useState(null);
  const [sidebarArticles, setSidebarArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return;

    const fetchArticle = async () => {
      try {
        const res = await fetch(`${API_URL}/blogs/${slug}`);
        const json = await res.json();
        if (json.success) {
          setArticle(json.data);
          
          // Fetch other recent articles for sidebar
          const listRes = await fetch(`${API_URL}/blogs?status=Published`);
          const listJson = await listRes.json();
          if (listJson.success) {
            setSidebarArticles(listJson.data.filter(item => item._id !== json.data._id).slice(0, 5));
          }
        } else {
          setError(json.message || 'Article details not found');
        }
      } catch (err) {
        setError('Failed to load article details');
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm font-bold text-gray-500">
        Loading article details...
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-danger font-bold">
        {error || 'Selected article could not be loaded.'}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
      
      {/* Left side: Article Content */}
      <main className="lg:col-span-8 space-y-6">
        
        {/* Back Button */}
        <button
          onClick={() => router.push('/news')}
          className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-primary uppercase cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Newsroom
        </button>

        {/* Article Metadata */}
        <div className="space-y-4 border-b border-gray-100 pb-6">
          <span className="bg-accent text-gray-900 text-[10px] uppercase font-black tracking-widest px-2.5 py-0.5 rounded-md inline-block">
            {article.type}
          </span>
          <h1 className="text-2.5xl sm:text-4xl font-black text-gray-950 tracking-tight leading-tight">
            {article.title}
          </h1>
          
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-gray-400">
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {new Date(article.createdAt).toLocaleDateString('en-IN')}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              {article.views} Views
            </span>
            {article.author && (
              <span className="text-gray-600">
                Author: {article.author.name}
              </span>
            )}
          </div>
        </div>

        {/* Content Body */}
        <article className="text-sm sm:text-base text-gray-700 leading-relaxed font-medium space-y-4">
          <div dangerouslySetInnerHTML={{ __html: article.content }} />
        </article>

        {/* Article Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="border-t border-gray-100 pt-6 flex flex-wrap gap-2 items-center">
            <Tag className="w-4.5 h-4.5 text-gray-400" />
            {article.tags.map((tag, idx) => (
              <span key={idx} className="bg-gray-150 rounded-full px-3 py-1 text-xs text-gray-600 font-semibold">
                #{tag}
              </span>
            ))}
          </div>
        )}

      </main>

      {/* Right side: Sidebar (Related News) */}
      <aside className="lg:col-span-4 space-y-6">
        <div className="bg-white border border-gray-150 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-extrabold text-gray-900 border-b border-gray-50 pb-2 text-xs uppercase tracking-wider">
            Related Articles
          </h3>
          {sidebarArticles.length === 0 ? (
            <p className="text-xs text-gray-400 italic">No other articles available.</p>
          ) : (
            <div className="space-y-4">
              {sidebarArticles.map((sidebar) => (
                <Link
                  key={sidebar._id}
                  href={`/news/${sidebar.slug}`}
                  className="block space-y-1 hover:opacity-80 transition-opacity cursor-pointer group"
                >
                  <span className="text-[9px] uppercase font-bold text-accent block leading-3">{sidebar.type}</span>
                  <h4 className="font-extrabold text-xs text-gray-800 line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                    {sidebar.title}
                  </h4>
                  <span className="text-[10px] text-gray-400 font-semibold leading-3 block">
                    {new Date(sidebar.createdAt).toLocaleDateString('en-IN')}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </aside>

    </div>
  );
}

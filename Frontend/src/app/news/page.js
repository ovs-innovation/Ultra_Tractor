'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Newspaper, ChevronRight, Eye, Calendar, BookOpen } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function NewsroomPage() {
  const [blogs, setBlogs] = useState([]);
  const [activeType, setActiveType] = useState('All'); // 'All' | 'Blog' | 'News' | 'Tip'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await fetch(`${API_URL}/blogs?status=Published`);
        const json = await res.json();
        if (json.success) {
          setBlogs(json.data);
        }
      } catch (err) {
        console.error('Failed to fetch articles:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  const filteredBlogs = activeType === 'All'
    ? blogs
    : blogs.filter(item => item.type === activeType);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-gray-100 pb-6">
        <div>
          <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Agricultural Knowledge</span>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight mt-0.5">Ultra Tractor Newsroom</h1>
          <p className="text-xs text-gray-500 font-semibold mt-1">
            Stay updated with brand announcements, machine guides, and expert farming hacks.
          </p>
        </div>

        {/* Tab triggers */}
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Blog', 'News', 'Tip'].map((type) => (
            <button
              key={type}
              onClick={() => setActiveType(type)}
              className={`text-xs font-extrabold px-4 py-2 rounded-full cursor-pointer transition-all ${
                activeType === type
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-550 hover:bg-gray-50'
              }`}
            >
              {type === 'All' ? 'All Articles' : type === 'Tip' ? 'Farming Tips' : `${type}s`}
            </button>
          ))}
        </div>
      </div>

      {/* Grid listing */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-gray-100 rounded-2xl h-80 animate-pulse"></div>
          ))}
        </div>
      ) : filteredBlogs.length === 0 ? (
        <div className="bg-white border border-gray-150 rounded-2xl p-16 text-center text-gray-400 italic">
          No articles published under this type yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredBlogs.map((article) => (
            <Link
              key={article._id}
              href={`/news/${article.slug}`}
              className="bg-white border border-gray-150 rounded-2xl overflow-hidden shadow-sm hover:border-primary transition-all flex flex-col justify-between group cursor-pointer"
            >
              
              <div className="h-44 bg-gradient-to-tr from-primary/5 to-accent/5 flex items-center justify-center p-6 text-center text-primary font-black relative">
                <span className="absolute top-4 left-4 bg-accent text-gray-900 font-extrabold text-[9px] uppercase px-2.5 py-0.5 rounded-md">
                  {article.type}
                </span>
                <span className="text-sm px-4 leading-snug group-hover:scale-103 transition-transform">
                  {article.title}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-[10px] text-gray-400 font-extrabold">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(article.createdAt).toLocaleDateString('en-IN')}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      {article.views} Views
                    </span>
                  </div>
                  <h4 className="font-extrabold text-sm text-gray-800 leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                    {article.title}
                  </h4>
                  <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed font-semibold">
                    {article.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-gray-50 flex items-center justify-between text-xs font-bold text-primary">
                  <span>Read Article</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

            </Link>
          ))}
        </div>
      )}

    </div>
  );
}

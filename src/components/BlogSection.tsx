/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Calendar, User, Eye, ArrowRight, Loader2, BookOpen } from 'lucide-react';
import { BlogPost } from '../types';

export default function BlogSection() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedBlog, setSelectedBlog] = useState<BlogPost | null>(null);

  useEffect(() => {
    // Fetch articles from our express backend
    const fetchBlogs = async () => {
      try {
        const response = await fetch('/api/blogs');
        const data = await response.json();
        setBlogs(data);
      } catch (err) {
        console.error("Failed blog fetch:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  return (
    <div id="fashion-blogs-page" className="py-12 bg-[#fdfdfb] min-h-[80vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="border-b border-brand-charcoal/10 pb-4 mb-10 text-left">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-brand-charcoal">
            The Editorial Matrix
          </h2>
          <p className="text-xs font-mono text-brand-bronze uppercase tracking-widest mt-1">
            Styling theories, textile sciences, and seasonal balance drapes
          </p>
        </div>

        {loading ? (
          <div id="blog-loading" className="py-20 text-center">
            <Loader2 size={24} className="mx-auto text-brand-bronze animate-spin mb-2" />
            <p className="text-xs font-mono text-brand-charcoal/40 uppercase">Composing press pages...</p>
          </div>
        ) : selectedBlog ? (
          /* SINGLE BLOG ARTICLE DETAILED SCREEN */
          <div id="active-article-view" className="max-w-3xl mx-auto shadow-sm p-6 sm:p-8 bg-white border border-brand-charcoal/5 rounded-sm text-left space-y-6 animate-fadeIn">
            
            <button
              id="back-to-editorials-btn"
              onClick={() => setSelectedBlog(null)}
              className="text-[10px] uppercase tracking-widest font-mono font-bold text-brand-bronze hover:underline flex items-center gap-1.5 cursor-pointer"
            >
              ← Back to Editorial Grid
            </button>

            <div className="aspect-[16/9] w-full bg-[#f5f2eb] rounded-sm overflow-hidden">
              <img
                src={selectedBlog.image}
                alt={selectedBlog.title}
                className="w-full h-full object-cover object-center"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="space-y-2">
              <span className="text-[10px] uppercase font-mono tracking-wider bg-brand-sand px-2.5 py-1 text-brand-bronze font-bold rounded-sm inline-block">
                {selectedBlog.category}
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-brand-charcoal leading-snug">
                {selectedBlog.title}
              </h3>
              
              <div className="flex flex-wrap items-center gap-4 text-[10px] font-mono text-brand-charcoal/45 uppercase pt-2 border-y border-brand-charcoal/5 py-3">
                <span className="flex items-center gap-1"><User size={11} /> By {selectedBlog.author}</span>
                <span className="flex items-center gap-1"><Calendar size={11} /> {selectedBlog.date}</span>
                <span className="flex items-center gap-1"><BookOpen size={11} /> {selectedBlog.readTime}</span>
              </div>
            </div>

            <p className="text-sm text-brand-charcoal/80 leading-relaxed font-serif whitespace-pre-line first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:text-brand-charcoal">
              {selectedBlog.content}
            </p>

          </div>
        ) : (
          /* BLOG ARTICLE TILES GRID */
          <div id="blogs-grid-collection" className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {blogs.map((blog) => (
              <article
                id={`blog-card-${blog.id}`}
                key={blog.id}
                className="bg-white border border-brand-charcoal/5 p-4 rounded-sm flex flex-col justify-between hover:shadow-md transition-shadow text-left"
              >
                <div>
                  <div className="aspect-[16/10] w-full relative overflow-hidden rounded-sm bg-[#f5f2eb] cursor-pointer mb-4" onClick={() => setSelectedBlog(blog)}>
                    <img
                      src={blog.image}
                      alt={blog.title}
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-mono text-brand-bronze tracking-wider font-bold">{blog.category}</span>
                    <h3 onClick={() => setSelectedBlog(blog)} className="font-serif text-lg font-bold text-brand-charcoal hover:text-brand-bronze transition-colors cursor-pointer leading-snug line-clamp-2">
                      {blog.title}
                    </h3>
                    <p className="text-xs text-brand-charcoal/60 leading-relaxed font-sans line-clamp-3">
                      {blog.excerpt}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-brand-charcoal/5 flex items-center justify-between">
                  <div className="flex gap-3 text-[9px] font-mono text-brand-charcoal/45 uppercase">
                    <span>By {blog.author}</span>
                    <span>• {blog.readTime}</span>
                  </div>

                  <button
                    id={`blog-read-btn-${blog.id}`}
                    onClick={() => setSelectedBlog(blog)}
                    className="text-[10px] uppercase font-mono font-bold tracking-wider text-brand-charcoal hover:text-brand-bronze transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    Read Matrix <ArrowRight size={11} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard, Scale, Wrench, Shield, Users, Mail, Newspaper, Image as ImageIcon, Settings, LogOut, ChevronRight, Menu, Tag, HelpCircle, Star, Video
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function DashboardLayout({ children }) {
  const { adminUser, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Route security redirection
  useEffect(() => {
    if (!loading && !adminUser) {
      router.push('/login');
    }
  }, [adminUser, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-custom flex items-center justify-center text-sm font-bold text-gray-500">
        Loading administrator dashboard session...
      </div>
    );
  }

  if (!adminUser) return null;

  const menuItems = [
    { label: 'Overview', path: '/dashboard', icon: <LayoutDashboard className="w-4 h-4" />, roles: ['Super Admin', 'Admin', 'Editor', 'Sales Executive', 'Content Manager'] },
    { label: 'Tractors CMS', path: '/dashboard/tractors', icon: <Scale className="w-4 h-4" />, roles: ['Super Admin', 'Admin', 'Editor'] },
    { label: 'Brands', path: '/dashboard/brands', icon: <ChevronRight className="w-4 h-4" />, roles: ['Super Admin', 'Admin', 'Editor'] },
    { label: 'Categories', path: '/dashboard/categories', icon: <Tag className="w-4 h-4" />, roles: ['Super Admin', 'Admin', 'Editor'] },
    { label: 'Implements', path: '/dashboard/implements', icon: <Wrench className="w-4 h-4" />, roles: ['Super Admin', 'Admin', 'Editor'] },
    { label: 'Harvesters', path: '/dashboard/harvesters', icon: <Shield className="w-4 h-4" />, roles: ['Super Admin', 'Admin', 'Editor'] },
    { label: 'Dealers', path: '/dashboard/dealers', icon: <ChevronRight className="w-4 h-4" />, roles: ['Super Admin', 'Admin'] },
    { label: 'Enquiries Inbox', path: '/dashboard/enquiries', icon: <Mail className="w-4 h-4" />, roles: ['Super Admin', 'Admin', 'Sales Executive'] },
    { label: 'Blogs & News', path: '/dashboard/blogs', icon: <Newspaper className="w-4 h-4" />, roles: ['Super Admin', 'Admin', 'Editor', 'Content Manager'] },
    { label: 'Videos', path: '/dashboard/videos', icon: <Video className="w-4 h-4" />, roles: ['Super Admin', 'Admin', 'Editor', 'Content Manager'] },
    { label: 'Testimonials', path: '/dashboard/testimonials', icon: <Star className="w-4 h-4" />, roles: ['Super Admin', 'Admin', 'Editor'] },
    { label: 'FAQs', path: '/dashboard/faqs', icon: <HelpCircle className="w-4 h-4" />, roles: ['Super Admin', 'Admin', 'Editor', 'Content Manager'] },
    { label: 'Promotional Banners', path: '/dashboard/banners', icon: <ImageIcon className="w-4 h-4" />, roles: ['Super Admin', 'Admin'] },
    { label: 'User Directory & Roles', path: '/dashboard/users', icon: <Users className="w-4 h-4" />, roles: ['Super Admin', 'Admin'] },
    { label: 'System Settings', path: '/dashboard/settings', icon: <Settings className="w-4 h-4" />, roles: ['Super Admin', 'Admin'] },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      
      {/* Dark Sidebar Panel */}
      <aside className="w-full md:w-64 admin-sidebar flex flex-col justify-between flex-shrink-0 border-r border-gray-800">
        
        {/* Upper Side */}
        <div>
          {/* Logo Header */}
          <div className="h-20 border-b border-gray-800 flex items-center px-6">
            <Link href="/dashboard" className="flex items-center gap-3 group">
              <div className="bg-white rounded-xl p-1 flex items-center justify-center shadow-sm">
                <img
                  src="/logo_processed.png"
                  alt="Ultra Tractor Admin"
                  className="h-10 w-auto object-contain transition-all"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-black text-white tracking-tight leading-none">
                  ULTRA <span className="text-accent">ADMIN</span>
                </span>
                <span className="text-[8px] uppercase font-bold text-gray-500 tracking-wider mt-0.5">
                  Marketplace Management
                </span>
              </div>
            </Link>
          </div>

          {/* Profile Quick Summary */}
          <div className="p-6 border-b border-gray-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-accent/20 border border-accent/30 text-accent flex items-center justify-center font-black uppercase text-sm">
              {adminUser.name.charAt(0)}
            </div>
            <div>
              <p className="text-xs font-black text-white leading-tight">{adminUser.name.split(' ')[0]}</p>
              <span className="text-[9px] font-bold text-accent uppercase leading-tight">{adminUser.role}</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1">
            {menuItems.map((item) => {
              // Hide item if role doesn't match
              if (!item.roles.includes(adminUser.role)) return null;
              
              const isActive = pathname === item.path;
              
              return (
                <Link
                  key={item.label}
                  href={item.path}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    isActive 
                      ? 'bg-primary text-white shadow-md' 
                      : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Lower Side: Log Out */}
        <div className="p-4 border-t border-gray-800">
          <button
            onClick={() => {
              logout();
              router.push('/login');
            }}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold text-gray-400 hover:bg-danger/10 hover:text-danger transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

      </aside>

      {/* Main Content Workspace Panel */}
      <div className="flex-1 flex flex-col min-h-screen overflow-y-auto">
        <header className="bg-white border-b border-gray-150 h-20 px-6 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-xs font-bold text-gray-500">
              Welcome back, <span className="text-gray-900 font-extrabold">{adminUser.name}</span>
            </span>
          </div>
          <div className="text-xs font-bold text-gray-400">
            System Status: <span className="text-success font-black">ONLINE</span>
          </div>
        </header>

        <main className="p-6 sm:p-8 flex-grow">
          {children}
        </main>
      </div>

    </div>
  );
}

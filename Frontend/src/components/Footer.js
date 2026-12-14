import React from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, Shield, HelpCircle, FileText, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-50 text-slate-600 pt-16 pb-8 mt-20 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
        
        {/* Marketplace Brief */}
        <div className="lg:col-span-2 space-y-5">
          <Link href="/" className="inline-block group">
            <img
              src="/logo_processed.png"
              alt="Ultra Tractor"
              className="h-16 w-auto object-contain transition-all duration-200 group-hover:opacity-90 block"
            />
          </Link>
          <p className="text-xs text-slate-500 leading-relaxed max-w-sm font-semibold">
            India\'s trusted digital agricultural marketplace. Compare over 100+ tractors, implements, and harvesting machines. Get on-road prices, connect with authorized dealers, and check flexible finance schemes.
          </p>
          <div className="space-y-3 font-semibold text-xs text-slate-500">
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-primary" />
              <span>+91 1800-419-8765 (Toll Free)</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-primary" />
              <span>support@ultratractor.com</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-primary" />
              <span>Chanakyapuri, New Delhi, India</span>
            </div>
          </div>
        </div>

        {/* Popular Brands */}
        <div>
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 border-b border-slate-250 pb-2 mb-4">Popular Brands</h4>
          <ul className="space-y-2 text-xs font-semibold text-slate-500">
            <li><Link href="/brands/mahindra" className="hover:text-primary transition-colors">Mahindra Tractors</Link></li>
            <li><Link href="/brands/john-deere" className="hover:text-primary transition-colors">John Deere</Link></li>
            <li><Link href="/brands/swaraj" className="hover:text-primary transition-colors">Swaraj Tractors</Link></li>
            <li><Link href="/brands/sonalika" className="hover:text-primary transition-colors">Sonalika</Link></li>
            <li><Link href="/brands/new-holland" className="hover:text-primary transition-colors">New Holland</Link></li>
            <li><Link href="/brands/kubota" className="hover:text-primary transition-colors">Kubota</Link></li>
          </ul>
        </div>

        {/* Categories & Tools */}
        <div>
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 border-b border-slate-250 pb-2 mb-4">Equipment</h4>
          <ul className="space-y-2 text-xs font-semibold text-slate-500">
            <li><Link href="/implements?type=Rotavator" className="hover:text-primary transition-colors">Rotavators</Link></li>
            <li><Link href="/implements?type=Cultivator" className="hover:text-primary transition-colors">Cultivators</Link></li>
            <li><Link href="/implements?type=Baler" className="hover:text-primary transition-colors">Balers & Mulchers</Link></li>
            <li><Link href="/harvesters?type=Combine+Harvester" className="hover:text-primary transition-colors">Combine Harvesters</Link></li>
            <li><Link href="/harvesters?type=Rice+Harvester" className="hover:text-primary transition-colors">Rice Harvesters</Link></li>
            <li><Link href="/dealers" className="hover:text-primary transition-colors">Dealer Network</Link></li>
          </ul>
        </div>

        {/* Useful Pages & Support */}
        <div>
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 border-b border-slate-250 pb-2 mb-4">Resources</h4>
          <ul className="space-y-2 text-xs font-semibold text-slate-500">
            <li><Link href="/finance" className="hover:text-primary transition-colors flex items-center gap-1.5"><HelpCircle className="w-3.5 h-3.5 text-primary" /> EMI Calculator</Link></li>
            <li><Link href="/news" className="hover:text-primary transition-colors flex items-center gap-1.5"><FileText className="w-3.5 h-3.5 text-primary" /> Agriculture News</Link></li>
            <li><Link href="/about" className="hover:text-primary transition-colors">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
            <li><Link href="/terms" className="hover:text-primary transition-colors flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-primary" /> Terms of Use</Link></li>
            <li><Link href="/privacy" className="hover:text-primary transition-colors flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-primary" /> Privacy Policy</Link></li>
          </ul>
        </div>

      </div>

      {/* Footer Bottom Accent */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-slate-200 flex flex-col lg:flex-row justify-between items-center gap-4 text-xs font-semibold text-slate-500 text-center">
        <p>© {new Date().getFullYear()} Ultra Tractor. All rights reserved.</p>
        <p className="flex items-center gap-1 text-[10px] text-slate-400">
          Designed with <Heart className="w-3 h-3 text-danger fill-current" /> for India's farming communities.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/privacy" className="hover:text-primary transition-colors">
            Privacy
          </Link>
          <span className="text-slate-300" aria-hidden="true">|</span>
          <Link href="/terms" className="hover:text-primary transition-colors">
            Terms
          </Link>
          <span className="text-slate-300" aria-hidden="true">|</span>
          <span>
            Developed by <span className="text-primary font-bold">VastoraTech</span>
          </span>
        </div>
      </div>
    </footer>
  );
}

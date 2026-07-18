import React from 'react';
import { ShieldCheck, HelpCircle, Users, Award } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-12">
      <div className="text-center space-y-3">
        <span className="text-[10px] text-accent uppercase font-black tracking-widest block">Who We Are</span>
        <h1 className="text-3xl sm:text-4.5xl font-black text-gray-900 tracking-tight leading-none">About Ultra Tractor</h1>
        <p className="text-sm text-gray-500 max-w-xl mx-auto leading-relaxed">
          Powering Modern Agriculture since 2026. We are India\'s leading digital platform bridging the gap between farmers, implement manufacturers, and tractor dealers.
        </p>
      </div>

      <div className="bg-white border border-gray-150 rounded-2xl p-8 shadow-sm space-y-6">
        <h2 className="text-xl font-black text-gray-900 border-b border-gray-100 pb-3">Our Mission</h2>
        <p className="text-sm text-gray-600 leading-relaxed">
          At Ultra Tractor, we believe that transparency is key to agricultural empowerment. Buying a tractor is one of the largest financial investments an Indian farmer makes. Our platform ensures that farmers can read verified reviews, download original brochures, compare specs of up to 4 models, calculate accurate EMI breakdowns, and secure fair price quotes from local dealers without broker intervention.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { icon: <ShieldCheck className="w-8 h-8 text-primary" />, title: '100% Verified Specifications', desc: 'No guess work. We get specifications directly from authorized brochures.' },
          { icon: <Users className="w-8 h-8 text-primary" />, title: 'Dealer Network', desc: 'Connecting you with 500+ authorized dealers across 15+ Indian states.' },
          { icon: <Award className="w-8 h-8 text-primary" />, title: 'Farmer First', desc: 'Custom tools designed for rural screen usability and easy navigation.' }
        ].map((feat, idx) => (
          <div key={idx} className="bg-white border border-gray-155 rounded-2xl p-6 text-center space-y-3 shadow-sm">
            <div className="bg-primary/5 rounded-full p-3.5 w-max mx-auto">{feat.icon}</div>
            <h3 className="font-extrabold text-sm text-gray-850 leading-snug">{feat.title}</h3>
            <p className="text-xs text-gray-500 leading-normal">{feat.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

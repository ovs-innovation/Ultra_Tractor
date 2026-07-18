import React from 'react';

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-6 text-sm text-gray-700 leading-relaxed font-semibold">
      <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-none text-center">Privacy Policy</h1>
      <p className="text-xs text-gray-400 font-bold border-b border-gray-100 pb-2">Last Updated: July 2026</p>
      
      <p>
        At Ultra Tractor, we prioritize the confidentiality of our users. This privacy policy describes the types of information we capture, how it is stored in MongoDB, and who has access to it.
      </p>

      <div className="space-y-2">
        <h2 className="text-base font-black text-gray-900 uppercase tracking-wide">1. Information We Collect</h2>
        <p className="text-xs text-gray-500 font-medium">
          When you register an account, upload a profile picture, or submit enquiry forms (e.g. for loan estimates or dealer callbacks), we collect your name, email, phone number, state, district, and village parameters.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="text-base font-black text-gray-900 uppercase tracking-wide">2. How We Share Data</h2>
        <p className="text-xs text-gray-500 font-medium">
          We share your contact details ONLY with authorized dealerships of the brand you inquired about, to fulfill demo bookings, download brochure records, and provide local price quotes. We never sell your personal data to third-party databases.
        </p>
      </div>
    </div>
  );
}

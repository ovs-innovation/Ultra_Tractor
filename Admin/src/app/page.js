'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminRootPage() {
  const router = useRouter();

  useEffect(() => {
    router.push('/dashboard');
  }, [router]);

  return (
    <div className="p-12 text-center text-sm font-bold text-gray-500">
      Loading admin portal...
    </div>
  );
}

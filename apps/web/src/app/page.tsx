'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

const HomePage = () => {
  const router = useRouter();

  useEffect(() => {
    // Redirect to users page
    router.push('/users');
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          User Management Application
        </h1>
        <p className="text-gray-600">Redirecting to users...</p>
      </div>
    </div>
  );
};

export default HomePage;
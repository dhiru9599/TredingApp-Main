'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const Page = () => {
  const router = useRouter();
  
  useEffect(() => {
    router.replace('/trading');
  }, [router]);

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      color: '#94a3b8'
    }}>
      Redirecting to trading...
    </div>
  );
};

export default Page;

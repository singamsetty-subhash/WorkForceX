'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { useUser, FirebaseClientProvider } from '@/firebase';
import LandingPage from '@/components/landing-page';
import { Skeleton } from '@/components/ui/skeleton';

function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || user) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container flex h-14 items-center justify-between">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-9 w-24" />
          </div>
        </header>
        <main className="flex-1 container py-12 md:py-24 lg:py-32">
          <div className="grid gap-6 lg:grid-cols-[1fr_500px] lg:gap-12 xl:grid-cols-[1fr_600px]">
            <div className="flex flex-col justify-center space-y-4">
                <Skeleton className="h-12 w-3/4" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-2/3" />
                <div className="flex gap-2 pt-4">
                    <Skeleton className="h-11 w-32" />
                    <Skeleton className="h-11 w-32" />
                </div>
            </div>
            <Skeleton className="aspect-video w-full rounded-xl" />
          </div>
        </main>
      </div>
    );
  }

  return <LandingPage />;
}

export default function Page() {
  return (
    <FirebaseClientProvider>
      <Home />
    </FirebaseClientProvider>
  )
}

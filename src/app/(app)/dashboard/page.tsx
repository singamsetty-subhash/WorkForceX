'use client';

import {
  ArrowRight,
  Briefcase,
  Lightbulb,
  CheckCircle,
  Sparkles,
  Users,
  BookOpen,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { doc } from 'firebase/firestore';

import {
  analyzeCoursesForNewUser,
  type CourseAnalysisOutput,
} from '@/ai/ai-course-analysis';
import { handleUserQuery } from '@/ai/ai-query-handler';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import {
  useUser,
  useFirestore,
  useDoc,
  useMemoFirebase,
} from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';

const welcomeImage = PlaceHolderImages.find(
  (img) => img.id === 'dashboard-welcome'
);

export default function DashboardPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [analysis, setAnalysis] = useState<CourseAnalysisOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [queryResponse, setQueryResponse] = useState<string | null>(null);
  const [isQueryLoading, setIsQueryLoading] = useState(false);

  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  const { data: userProfile, isLoading: isProfileLoading } =
    useDoc(userProfileRef);
  const userType = userProfile?.userType;

  const handleCourseAnalysis = async () => {
    if (!userProfile) return;
    setIsLoading(true);
    setAnalysis(null);
    try {
      const result = await analyzeCoursesForNewUser({
        userRole: userProfile.userType,
      });
      setAnalysis(result);
    } catch (error) {
      console.error('Error analyzing courses:', error);
      // You could show an error toast here
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuerySubmit = async () => {
    if (!query) return;
    setIsQueryLoading(true);
    setQueryResponse(null);
    try {
      const result = await handleUserQuery({ query });
      setQueryResponse(result.response);
    } catch (error) {
      console.error('Error handling user query:', error);
      setQueryResponse('Sorry, I encountered an error. Please try again.');
    } finally {
      setIsQueryLoading(false);
    }
  };

  const getSummaryCards = () => {
    if (!userType) return [];
    switch (userType) {
      case 'job_seeker':
        return [
          {
            title: 'Recommended Jobs',
            value: '5 new jobs',
            icon: Briefcase,
            href: '/dashboard/jobs',
          },
          {
            title: 'Suggested Courses',
            value: '3 new courses',
            icon: Lightbulb,
            href: '/dashboard/training',
          },
        ];
      case 'employer':
        return [
          {
            title: 'Active Postings',
            value: '2 jobs',
            icon: Briefcase,
            href: '/dashboard/jobs',
          },
          {
            title: 'Applicants',
            value: '12 new',
            icon: Users,
            href: '/dashboard/jobs',
          },
        ];
      case 'learner':
        return [
          {
            title: 'Enrolled Courses',
            value: '4 courses',
            icon: BookOpen,
            href: '/dashboard/training',
          },
          {
            title: 'Completed',
            value: '1 course',
            icon: CheckCircle,
            href: '/dashboard/training',
          },
        ];
      case 'trainer':
        return [
          {
            title: 'Active Courses',
            value: '3 courses',
            icon: BookOpen,
            href: '/dashboard/training',
          },
          {
            title: 'Students',
            value: '52 enrolled',
            icon: Users,
            href: '/dashboard/training',
          },
        ];
      case 'admin':
        return [
          {
            title: 'Total Users',
            value: '...',
            icon: Users,
            href: '/admin',
          },
          {
            title: 'Total Jobs',
            value: '...',
            icon: Briefcase,
            href: '/admin',
          },
        ];
      case 'institution':
        return [
          {
            title: 'Active Postings',
            value: '...',
            icon: Briefcase,
            href: '/dashboard/jobs',
          },
          {
            title: 'Managed Courses',
            value: '...',
            icon: BookOpen,
            href: '/dashboard/training',
          },
        ];
      default:
        return [];
    }
  };
  const summaryCards = getSummaryCards();

  if (isProfileLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <Skeleton className="h-9 w-64" />
            <Skeleton className="mt-2 h-5 w-80" />
          </div>
        </div>
        <Skeleton className="h-64 w-full" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">
            Welcome back,{' '}
            {userProfile?.institutionName ||
              userProfile?.firstName ||
              user?.displayName ||
              user?.email ||
              'User'}
            !
          </h1>
          <p className="text-muted-foreground">
            Here's a snapshot of your professional world.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-xl">
            Get Started
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col justify-between rounded-lg border bg-card p-6">
            <div>
              <h3 className="text-lg font-semibold">Complete Your Profile</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                A complete profile attracts more opportunities.
              </p>
            </div>
            <div className="mt-4">
              <Progress value={75} className="h-2" />
              <p className="mt-2 text-sm font-medium">75% Complete</p>
              <Button asChild variant="outline" size="sm" className="mt-3">
                <Link href="/dashboard/profile">
                  Continue <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
          {welcomeImage && (
            <div className="relative hidden h-full min-h-[200px] w-full overflow-hidden rounded-lg sm:block">
              <Image
                src={welcomeImage.imageUrl}
                alt={welcomeImage.description}
                data-ai-hint={welcomeImage.imageHint}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-0 p-4">
                <h3 className="font-headline text-lg font-semibold text-primary-foreground">
                  Explore Opportunities
                </h3>
                <p className="mt-1 text-sm text-primary-foreground/80">
                  Your next career move is just a click away.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {summaryCards.map((item) => (
          <Card key={item.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {item.title}
              </CardTitle>
              <item.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{item.value}</div>
              <Button asChild variant="link" className="-ml-4">
                <Link href={item.href}>
                  View all <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-xl">Next Steps</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {userType === 'job_seeker' && (
            <div className="flex items-center gap-4 rounded-md border p-4">
              <CheckCircle className="h-6 w-6 text-green-500" />
              <div>
                <h4 className="font-medium">
                  Run Your First Skill Gap Analysis
                </h4>
                <p className="text-sm text-muted-foreground">
                  See which skills you need for your dream job.
                </p>
              </div>
              <Button asChild className="ml-auto">
                <Link href="/dashboard/analysis">Analyze Now</Link>
              </Button>
            </div>
          )}
          {(userType === 'job_seeker' || userType === 'learner') && (
            <div className="flex items-center gap-4 rounded-md border p-4">
              <Sparkles className="h-6 w-6 text-primary" />
              <div>
                <h4 className="font-medium">Get AI Course Recommendations</h4>
                <p className="text-sm text-muted-foreground">
                  Let our AI suggest courses based on your role.
                </p>
              </div>
              <Button
                onClick={handleCourseAnalysis}
                disabled={isLoading}
                className="ml-auto"
              >
                {isLoading ? 'Analyzing...' : 'Get Suggestions'}
              </Button>
            </div>
          )}
          {(userType === 'employer' || userType === 'institution') && (
            <div className="flex items-center gap-4 rounded-md border p-4">
              <Briefcase className="h-6 w-6 text-primary" />
              <div>
                <h4 className="font-medium">Post a New Job</h4>
                <p className="text-sm text-muted-foreground">
                  Find the perfect candidate for your team.
                </p>
              </div>
              <Button asChild className="ml-auto">
                <Link href="/dashboard/jobs">Post Job</Link>
              </Button>
            </div>
          )}
          {(userType === 'trainer' || userType === 'institution') && (
            <div className="flex items-center gap-4 rounded-md border p-4">
              <BookOpen className="h-6 w-6 text-primary" />
              <div>
                <h4 className="font-medium">Create a New Course</h4>
                <p className="text-sm text-muted-foreground">
                  Share your knowledge with learners.
                </p>
              </div>
              <Button asChild className="ml-auto">
                <Link href="/dashboard/training">Create Course</Link>
              </Button>
            </div>
          )}
          {userType !== 'job_seeker' &&
            userType !== 'learner' &&
            userType !== 'employer' &&
            userType !== 'trainer' &&
            userType !== 'institution' &&
            userType !== 'admin' && (
              <p className="text-muted-foreground">
                Your dashboard is being set up. More features coming soon!
              </p>
            )}
        </CardContent>
      </Card>

      {analysis && (
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-xl">
              Your Recommended Courses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="whitespace-pre-wrap rounded-md bg-muted p-4 font-body text-sm text-muted-foreground">
              {analysis.recommendedCourses}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2 text-xl">
            <Sparkles className="h-5 w-5 text-primary" />
            Ask Deep Seek AI
          </CardTitle>
          <CardDescription>
            Have a question? Get instant answers from our AI assistant.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Textarea
              placeholder="Type your question here..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={isQueryLoading}
            />
            <Button
              onClick={handleQuerySubmit}
              disabled={isQueryLoading || !query}
            >
              {isQueryLoading ? 'Thinking...' : 'Ask AI'}
            </Button>
          </div>
          {queryResponse && (
            <div className="mt-4 whitespace-pre-wrap rounded-md bg-muted p-4 font-body text-sm text-muted-foreground">
              {queryResponse}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

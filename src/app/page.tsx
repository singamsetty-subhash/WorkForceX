import {
  Briefcase,
  Lightbulb,
  School,
  Users,
  CheckCircle,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Logo from '@/components/logo';

const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-image');
const employerImage = PlaceHolderImages.find(
  (img) => img.id === 'employer-image'
);
const seekerImage = PlaceHolderImages.find(
  (img) => img.id === 'job-seeker-image'
);
const learnerImage = PlaceHolderImages.find(
  (img) => img.id === 'learner-image'
);
const trainerImage = PlaceHolderImages.find(
  (img) => img.id === 'trainer-image'
);

const userRoles = [
  {
    icon: Briefcase,
    title: 'Employers',
    description:
      'Post job openings, discover skilled candidates, and build your dream team with ease.',
    image: employerImage,
  },
  {
    icon: Users,
    title: 'Job Seekers',
    description:
      'Explore job opportunities, get skill recommendations, and land your next role.',
    image: seekerImage,
  },
  {
    icon: School,
    title: 'Skill Learners',
    description:
      'Upskill with courses from expert trainers and get ready for the job market.',
    image: learnerImage,
  },
  {
    icon: Lightbulb,
    title: 'Trainers',
    description:
      'Share your expertise, create courses, and empower the next generation of professionals.',
    image: trainerImage,
  },
];

const features = [
  { text: 'Role-Based Dashboards' },
  { text: 'AI-Powered Skill Analysis' },
  { text: 'Comprehensive Job Listings' },
  { text: 'Dynamic Training Marketplace' },
  { text: 'Seamless Application Tracking' },
  { text: 'Verified User Profiles' },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Logo className="h-6 w-6" />
            <span className="font-bold font-headline">CareerConnect Hub</span>
          </Link>
          <div className="flex flex-1 items-center justify-end space-x-4">
            <nav className="flex items-center space-x-2">
              <Button asChild>
                <Link href="/login">Get Started</Link>
              </Button>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_500px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="font-headline text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                    Connect, Learn, and Grow Your Career
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    CareerConnect Hub is your all-in-one platform for jobs,
                    skills, and professional development. Bridge the gap between
                    ambition and opportunity.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/login">Join Now</Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link href="#features">Learn More</Link>
                  </Button>
                </div>
              </div>
              {heroImage && (
                <Image
                  src={heroImage.imageUrl}
                  alt={heroImage.description}
                  data-ai-hint={heroImage.imageHint}
                  width={600}
                  height={400}
                  className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last"
                />
              )}
            </div>
          </div>
        </section>

        <section id="features" className="w-full bg-muted py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm">
                  Key Features
                </div>
                <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">
                  A Unified Ecosystem for Success
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Our platform integrates everything you need for career
                  advancement and workforce development in one place.
                </p>
              </div>
            </div>
            <div className="mx-auto mt-12 grid max-w-5xl items-center gap-6 sm:grid-cols-2 md:grid-cols-3 lg:gap-12">
              {features.map((feature) => (
                <div key={feature.text} className="flex items-start space-x-3">
                  <CheckCircle className="mt-1 h-5 w-5 flex-shrink-0 text-primary" />
                  <p className="font-medium">{feature.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
            <div className="space-y-3">
              <h2 className="font-headline text-3xl font-bold tracking-tighter md:text-4xl/tight">
                Empowering Every Professional Journey
              </h2>
              <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Whether you're hiring, job hunting, learning, or teaching,
                CareerConnect Hub provides the tools you need to thrive.
              </p>
            </div>
            <div className="grid w-full grid-cols-1 gap-6 pt-12 sm:grid-cols-2 lg:grid-cols-4">
              {userRoles.map((role) => (
                <Card key={role.title} className="text-left">
                  <CardHeader>
                    {role.image && (
                      <Image
                        src={role.image.imageUrl}
                        alt={role.image.description}
                        data-ai-hint={role.image.imageHint}
                        width={400}
                        height={250}
                        className="mb-4 aspect-video w-full rounded-md object-cover"
                      />
                    )}
                    <CardTitle className="flex items-center gap-2 font-headline">
                      <role.icon className="h-6 w-6" />
                      {role.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {role.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="container flex flex-col items-center justify-between gap-4 py-10 md:h-24 md:flex-row md:py-0">
          <div className="flex flex-col items-center gap-4 px-8 md:flex-row md:gap-2 md:px-0">
            <Logo className="h-6 w-6" />
            <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
              © {new Date().getFullYear()} CareerConnect Hub. All rights
              reserved.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">
              Terms of Service
            </Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">
              Privacy Policy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

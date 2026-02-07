'use client';

import { collection, query } from 'firebase/firestore';
import Image from 'next/image';
import {
  useFirestore,
  useCollection,
  useMemoFirebase,
  useUser,
  useDoc
} from '@/firebase';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { doc } from 'firebase/firestore';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';

// Find images for mock jobs
const mockJobs = [
  {
    id: 'mock-job-1',
    title: 'Full-Stack Developer',
    description: 'We are looking for a skilled Full-Stack Developer to build and maintain scalable web applications using the MERN stack.',
    requiredSkills: ['React', 'Node.js', 'Express', 'MongoDB'],
    location: 'Remote',
    image: PlaceHolderImages.find(img => img.id === 'job-full-stack'),
  },
  {
    id: 'mock-job-2',
    title: 'Java Developer',
    description: 'Join our backend team to develop robust and high-performance services using Java and the Spring framework.',
    requiredSkills: ['Java', 'Spring Boot', 'Microservices', 'SQL'],
    location: 'Austin, TX',
    image: PlaceHolderImages.find(img => img.id === 'job-java-dev'),
  },
  {
    id: 'mock-job-3',
    title: 'Data Scientist',
    description: 'Analyze large datasets to extract meaningful insights and build predictive models to drive business decisions.',
    requiredSkills: ['Python', 'Pandas', 'Scikit-learn', 'TensorFlow'],
    location: 'San Francisco, CA',
    image: PlaceHolderImages.find(img => img.id === 'job-data-scientist'),
  },
    {
    id: 'mock-job-4',
    title: 'UI/UX Designer',
    description: 'Create intuitive and visually appealing user interfaces for our web and mobile applications. A strong portfolio is required.',
    requiredSkills: ['Figma', 'Adobe XD', 'Prototyping', 'User Research'],
    location: 'New York, NY',
    image: PlaceHolderImages.find(img => img.id === 'job-ui-ux'),
  },
  {
    id: 'mock-job-5',
    title: 'Cloud Engineer (AWS)',
    description: 'Design, implement, and manage our cloud infrastructure on AWS. Experience with CI/CD and infrastructure as code is a must.',
    requiredSkills: ['AWS', 'Terraform', 'Docker', 'Kubernetes'],
    location: 'Remote',
    image: PlaceHolderImages.find(img => img.id === 'job-cloud-eng'),
  },
    {
    id: 'mock-job-6',
    title: 'Cybersecurity Analyst',
    description: 'Protect our systems from cyber threats by monitoring networks, investigating incidents, and implementing security measures.',
    requiredSkills: ['Network Security', 'SIEM', 'Penetration Testing'],
    location: 'Washington D.C.',
    image: PlaceHolderImages.find(img => img.id === 'job-cybersecurity'),
  },
];

// Find a generic image for DB jobs
const defaultJobImage = PlaceHolderImages.find(img => img.id === 'job-seeker-image');

export default function JobsPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  const { data: userProfile, isLoading: isProfileLoading } = useDoc(userProfileRef);
  const userType = userProfile?.userType;

  // This will query all job postings from all users.
  // In a real app, you might want to have a single top-level `jobPostings` collection.
  // For now, this structure assumes jobs are under a user.
  const jobsQuery = useMemoFirebase(
    () => (firestore && user) ? query(collection(firestore, 'users', user.uid, 'jobPostings')) : null,
    [firestore, user]
  );
  const { data: jobsFromDb, isLoading: areJobsLoading } = useCollection(jobsQuery);

  const isLoading = isProfileLoading || areJobsLoading;

  let jobsToDisplay: any[] = [];
  if (!isLoading) {
    if (jobsFromDb && jobsFromDb.length > 0) {
        jobsToDisplay = jobsFromDb.map((job: any) => ({ ...job, image: defaultJobImage }));
    } else {
        jobsToDisplay = mockJobs;
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">
            Job Board
          </h1>
          <p className="text-muted-foreground">
            {userType === 'job_seeker' ? 'Find your next opportunity.' : 'Manage your job postings.'}
          </p>
        </div>
        {userType === 'employer' && (
            <Button asChild>
                <Link href="#">
                    <PlusCircle className="mr-2" />
                    Post a Job
                </Link>
            </Button>
        )}
      </div>

       {isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                 <Skeleton className="h-4 w-full mb-2" />
                 <Skeleton className="h-4 w-5/6 mb-4" />
                 <div className="flex flex-wrap gap-2">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-6 w-24" />
                    <Skeleton className="h-6 w-16" />
                 </div>
              </CardContent>
              <CardFooter>
                 <Skeleton className="h-10 w-28" />
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {jobsToDisplay.map((job) => (
            <Card key={job.id} className="flex flex-col">
              <CardHeader>
                {job.image && <div className="relative mb-4 h-40 w-full overflow-hidden rounded-md">
                    <Image src={job.image.imageUrl} alt={job.title} fill className="object-cover" data-ai-hint={job.image.imageHint} />
                </div>}
                <CardTitle>{job.title}</CardTitle>
                <CardDescription>{job.location}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow space-y-4">
                 <p className="text-sm text-muted-foreground line-clamp-2">{job.description}</p>
                 <div>
                    <h4 className="mb-2 text-sm font-medium">Skills</h4>
                    <div className="flex flex-wrap gap-2">
                        {job.requiredSkills.map((skill: string) => (
                            <Badge key={skill} variant="secondary">{skill}</Badge>
                        ))}
                    </div>
                 </div>
              </CardContent>
              <CardFooter>
                {userType === 'job_seeker' && (<Button>Apply Now</Button>)}
                {userType === 'employer' && (<Button variant="outline">Edit</Button>)}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

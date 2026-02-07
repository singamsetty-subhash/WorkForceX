'use client';

import { useState } from 'react';
import { collection, query } from 'firebase/firestore';
import { PlusCircle, Search } from 'lucide-react';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { CreateCourseForm } from '@/components/create-course-form';
import { doc } from 'firebase/firestore';
import { Badge } from '@/components/ui/badge';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Input } from '@/components/ui/input';

// Find a generic image for DB courses
const defaultCourseImage = PlaceHolderImages.find(img => img.id === 'learner-image');

// Mock data for when the DB is empty
const mockCourses = [
  {
    id: 'mock-1',
    title: 'Full-Stack Web Development Bootcamp',
    description: 'Master the MERN stack and become a full-stack developer in 12 weeks. Covers React, Node.js, Express, and MongoDB.',
    schedule: '12 Weeks, Full-time',
    price: 4999,
    trainerId: 'mock-trainer-1',
    image: PlaceHolderImages.find(img => img.id === 'course-full-stack')
  },
  {
    id: 'mock-2',
    title: 'Advanced Python for Data Science',
    description: 'Deep dive into Python libraries like Pandas, NumPy, and Scikit-learn for advanced data analysis and machine learning.',
    schedule: '8 Weeks, Part-time',
    price: 799,
    trainerId: 'mock-trainer-2',
    image: PlaceHolderImages.find(img => img.id === 'course-data-science')
  },
  {
    id: 'mock-3',
    title: 'UI/UX Design Fundamentals',
    description: 'Learn the principles of user-centered design, wireframing, and prototyping using Figma.',
    schedule: 'Self-paced',
    price: 499,
    trainerId: 'mock-trainer-3',
    image: PlaceHolderImages.find(img => img.id === 'course-ui-ux')
  },
  {
    id: 'mock-4',
    title: 'Certified Cloud Practitioner (AWS)',
    description: 'Prepare for the AWS Certified Cloud Practitioner exam with this comprehensive course on AWS core services.',
    schedule: '4 Weekends',
    price: 899,
    trainerId: 'mock-trainer-4',
    image: PlaceHolderImages.find(img => img.id === 'course-aws-cloud')
  },
  {
    id: 'mock-5',
    title: 'Digital Marketing Masterclass',
    description: 'Master SEO, SEM, social media marketing, and content strategy to grow businesses online.',
    schedule: 'Self-paced',
    price: 649,
    trainerId: 'mock-trainer-5',
    image: PlaceHolderImages.find(img => img.id === 'course-digital-marketing')
  },
  {
    id: 'mock-6',
    title: 'Introduction to Cybersecurity',
    description: 'Understand the basics of cybersecurity, common threats, and how to protect digital assets.',
    schedule: '6 Weeks, Evenings',
    price: 599,
    trainerId: 'mock-trainer-6',
    image: PlaceHolderImages.find(img => img.id === 'course-cybersecurity')
  }
];

export default function TrainingPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  const { data: userProfile, isLoading: isProfileLoading } = useDoc(userProfileRef);

  const coursesQuery = useMemoFirebase(
    () => firestore ? query(collection(firestore, 'trainingCourses')) : null,
    [firestore]
  );
  const { data: coursesFromDb, isLoading: areCoursesLoading } = useCollection(coursesQuery);
  const userType = userProfile?.userType;

  const isLoading = isProfileLoading || areCoursesLoading;

  let coursesToDisplay: any[] = [];
  if (!isLoading) {
    if (coursesFromDb && coursesFromDb.length > 0) {
        coursesToDisplay = coursesFromDb.map((course: any) => ({ ...course, image: defaultCourseImage }));
    } else {
        coursesToDisplay = mockCourses;
    }
  }
  
  const filteredCourses = coursesToDisplay.filter(course => 
    course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    course.description.toLowerCase().includes(searchQuery.toLowerCase())
  );


  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">
            Training Marketplace
          </h1>
          <p className="text-muted-foreground">
            Discover courses to enhance your skills.
          </p>
        </div>
        {userType === 'trainer' && (
          <Dialog open={isCreateDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2" />
                Create Course
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Create a New Course</DialogTitle>
              </DialogHeader>
              <CreateCourseForm onFinished={() => setCreateDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
            placeholder="Search for courses by title or description..."
            className="w-full pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
        />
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
                <Skeleton className="h-10 w-full" />
              </CardContent>
              <CardFooter className="flex justify-between">
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-8 w-20" />
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses && filteredCourses.length > 0 ? (
            filteredCourses.map((course: any) => (
              <Card key={course.id} className="flex flex-col">
                <CardHeader>
                   {course.image && <div className="relative mb-4 h-40 w-full overflow-hidden rounded-md">
                        <Image src={course.image.imageUrl} alt={course.title} fill className="object-cover" data-ai-hint={course.image.imageHint} />
                    </div>}
                  <CardTitle>{course.title}</CardTitle>
                  <CardDescription>{course.schedule}</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-sm text-muted-foreground line-clamp-3">{course.description}</p>
                </CardContent>
                <CardFooter className="flex items-center justify-between">
                  <Badge variant="secondary" className="text-lg font-bold">
                    ${course.price.toFixed(2)}
                  </Badge>
                  {userType === 'learner' && <Button>Enroll</Button>}
                  {userType === 'trainer' && course.trainerId === user?.uid && <Button variant="outline">Edit</Button>}
                </CardFooter>
              </Card>
            ))
          ) : (
            <p className="col-span-full text-center text-muted-foreground">
              {searchQuery 
                ? `No courses found for "${searchQuery}".` 
                : `No courses available yet. ${userType === 'trainer' ? "Why don't you create one?" : ''}`
              }
            </p>
          )}
        </div>
      )}
    </div>
  );
}

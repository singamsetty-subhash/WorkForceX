'use client';

import { useState } from 'react';
import { collection, query } from 'firebase/firestore';
import { PlusCircle } from 'lucide-react';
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

const courseImage = PlaceHolderImages.find(img => img.id === 'learner-image');

export default function TrainingPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);
  
  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  const { data: userProfile, isLoading: isProfileLoading } = useDoc(userProfileRef);

  const coursesQuery = useMemoFirebase(
    () => firestore ? query(collection(firestore, 'trainingCourses')) : null,
    [firestore]
  );
  const { data: courses, isLoading: areCoursesLoading } = useCollection(coursesQuery);
  const userType = userProfile?.userType;

  const isLoading = isProfileLoading || areCoursesLoading;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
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
          {courses && courses.length > 0 ? (
            courses.map((course: any) => (
              <Card key={course.id} className="flex flex-col">
                <CardHeader>
                   {courseImage && <div className="relative mb-4 h-40 w-full overflow-hidden rounded-md">
                        <Image src={courseImage.imageUrl} alt={course.title} fill className="object-cover" data-ai-hint={courseImage.imageHint} />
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
              No courses available yet. {userType === 'trainer' && "Why don't you create one?"}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

    
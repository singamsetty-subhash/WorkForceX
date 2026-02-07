'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { serverTimestamp } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import {
  useUser,
  useFirestore,
  addDocumentNonBlocking,
  useMemoFirebase,
} from '@/firebase';
import { collection } from 'firebase/firestore';

const jobPostingSchema = z.object({
  title: z.string().min(1, { message: 'Title is required.' }),
  description: z.string().min(1, { message: 'Description is required.' }),
  location: z.string().min(1, { message: 'Location is required.' }),
  salary: z.coerce
    .number()
    .min(0, { message: 'Salary must be a positive number.' }),
  requiredSkills: z
    .string()
    .min(1, { message: 'Please list at least one skill.' }),
});

interface CreateJobPostingFormProps {
  onFinished?: () => void;
}

export function CreateJobPostingForm({ onFinished }: CreateJobPostingFormProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const jobPostingsRef = useMemoFirebase(
    () =>
      firestore && user
        ? collection(firestore, 'users', user.uid, 'jobPostings')
        : null,
    [firestore, user]
  );

  const form = useForm<z.infer<typeof jobPostingSchema>>({
    resolver: zodResolver(jobPostingSchema),
    defaultValues: {
      title: '',
      description: '',
      location: '',
      salary: 0,
      requiredSkills: '',
    },
  });

  function onSubmit(values: z.infer<typeof jobPostingSchema>) {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to post a job.',
      });
      return;
    }
    if (!jobPostingsRef) return;

    addDocumentNonBlocking(jobPostingsRef, {
      ...values,
      requiredSkills: values.requiredSkills
        .split(',')
        .map((skill) => skill.trim()),
      employerId: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    toast({
      title: 'Job Posted',
      description: 'Your new job posting is now live.',
    });
    form.reset();
    if (onFinished) {
      onFinished();
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Job Title</FormLabel>
              <FormControl>
                <Input
                  placeholder="e.g., Senior Software Engineer"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Job Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Describe the role and responsibilities..."
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="requiredSkills"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Required Skills</FormLabel>
              <FormControl>
                <Input placeholder="e.g., React, Node.js, SQL" {...field} />
              </FormControl>
              <p className="text-sm text-muted-foreground">
                Please provide a comma-separated list of skills.
              </p>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location</FormLabel>
              <FormControl>
                <Input
                  placeholder="e.g., San Francisco, CA or Remote"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="salary"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Salary (₹)</FormLabel>
              <FormControl>
                <Input type="number" placeholder="90000" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Posting...' : 'Post Job'}
          </Button>
        </div>
      </form>
    </Form>
  );
}

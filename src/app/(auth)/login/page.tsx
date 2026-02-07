
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Logo from '@/components/logo';
import {
  useAuth,
  useFirestore,
  setDocumentNonBlocking,
  addDocumentNonBlocking,
  useUser,
  useFirebaseApp,
} from '@/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import {
  getStorage,
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
} from 'firebase/storage';
import { doc, serverTimestamp, collection } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters.' }),
});

const signupSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters.' }),
  role: z.enum(['employer', 'job_seeker', 'learner', 'trainer', 'admin'], {
    required_error: 'You must select a role.',
  }),
  resume: z.any().optional(),
});

const institutionSignupSchema = z.object({
  institutionName: z.string().min(1, { message: 'Institution name is required.' }),
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters.' }),
});


export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const app = useFirebaseApp();
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const [isSigningUp, setIsSigningUp] = useState(false);

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isUserLoading, router]);

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const signupForm = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: { email: '', password: '', role: undefined },
  });

  const institutionForm = useForm<z.infer<typeof institutionSignupSchema>>({
    resolver: zodResolver(institutionSignupSchema),
    defaultValues: { institutionName: '', email: '', password: '' },
  });

  const selectedRole = signupForm.watch('role');

  function onLoginSubmit(values: z.infer<typeof loginSchema>) {
    signInWithEmailAndPassword(auth, values.email, values.password)
      .then(() => {
        router.push('/dashboard');
      })
      .catch((error) => {
        toast({
          variant: 'destructive',
          title: 'Sign in failed',
          description: error.message,
        });
      });
  }

  async function onSignupSubmit(values: z.infer<typeof signupSchema>) {
    setIsSigningUp(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        values.email,
        values.password
      );
      const user = userCredential.user;

      let resumeUrl = '';
      const resumeFile = values.resume?.[0];

      if (resumeFile && values.role === 'job_seeker') {
        const storage = getStorage(app);
        const resumeRef = storageRef(
          storage,
          `resumes/${user.uid}/${resumeFile.name}`
        );
        await uploadBytes(resumeRef, resumeFile);
        resumeUrl = await getDownloadURL(resumeRef);
      }

      const userProfile = {
        id: user.uid,
        userType: values.role,
        email: user.email,
        firstName: '',
        lastName: '',
        skills: [],
        availability: '',
        interests: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        ...(resumeUrl && { resumeUrl }),
      };

      const userDocRef = doc(firestore, 'users', user.uid);
      setDocumentNonBlocking(userDocRef, userProfile, { merge: false });

      const newUserEvent = {
        userId: user.uid,
        email: user.email,
        userType: values.role,
        createdAt: serverTimestamp(),
      };
      const newUserEventsRef = collection(firestore, 'newUserEvents');
      addDocumentNonBlocking(newUserEventsRef, newUserEvent);

      router.push('/dashboard');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Sign up failed',
        description: error.message,
      });
    } finally {
      setIsSigningUp(false);
    }
  }

  async function onInstitutionSignupSubmit(values: z.infer<typeof institutionSignupSchema>) {
    setIsSigningUp(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        values.email,
        values.password
      );
      const user = userCredential.user;

      const userProfile = {
        id: user.uid,
        userType: 'institution',
        email: user.email,
        institutionName: values.institutionName,
        firstName: '',
        lastName: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const userDocRef = doc(firestore, 'users', user.uid);
      setDocumentNonBlocking(userDocRef, userProfile, { merge: false });

      const newUserEvent = {
        userId: user.uid,
        email: user.email,
        userType: 'institution',
        createdAt: serverTimestamp(),
      };
      const newUserEventsRef = collection(firestore, 'newUserEvents');
      addDocumentNonBlocking(newUserEventsRef, newUserEvent);

      router.push('/dashboard');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Sign up failed',
        description: error.message,
      });
    } finally {
      setIsSigningUp(false);
    }
  }

  if (isUserLoading || user) {
    return (
      <div className="w-[400px] flex flex-col items-center space-y-4">
        <Link href="/" className="flex items-center space-x-2 text-foreground">
          <Logo className="h-6 w-6" />
          <span className="font-headline text-xl font-bold">
            WorkForce X
          </span>
        </Link>
        <Card className="w-full">
          <CardHeader>
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-5 w-3/4" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center space-y-4">
      <Link href="/" className="flex items-center space-x-2 text-foreground">
        <Logo className="h-6 w-6" />
        <span className="font-headline text-xl font-bold">
          WorkForce X
        </span>
      </Link>
      <Tabs defaultValue="login" className="w-[400px]">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="login">Sign In</TabsTrigger>
          <TabsTrigger value="signup">Sign Up</TabsTrigger>
          <TabsTrigger value="institution">Institutions</TabsTrigger>
        </TabsList>
        <TabsContent value="login">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Sign In</CardTitle>
              <CardDescription>
                Welcome back! Enter your credentials to access your account.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...loginForm}>
                <form
                  onSubmit={loginForm.handleSubmit(onLoginSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={loginForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="you@example.com"
                            {...field}
                            type="email"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={loginForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="••••••••"
                            {...field}
                            type="password"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full">
                    Sign In
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="signup">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Sign Up</CardTitle>
              <CardDescription>
                Create an account to start your journey with us.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...signupForm}>
                <form
                  onSubmit={signupForm.handleSubmit(onSignupSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={signupForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="you@example.com"
                            {...field}
                            type="email"
                            disabled={isSigningUp}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={signupForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="••••••••"
                            {...field}
                            type="password"
                            disabled={isSigningUp}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={signupForm.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>I am a...</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          disabled={isSigningUp}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select your role" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="job_seeker">
                              Job Seeker
                            </SelectItem>
                            <SelectItem value="employer">Employer</SelectItem>
                            <SelectItem value="learner">
                              Skill Learner
                            </SelectItem>
                            <SelectItem value="trainer">Trainer</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {selectedRole === 'job_seeker' && (
                    <FormField
                      control={signupForm.control}
                      name="resume"
                      render={({ field: { onChange, onBlur, name, ref } }) => (
                        <FormItem>
                          <FormLabel>Resume (Optional)</FormLabel>
                          <FormControl>
                            <Input
                              type="file"
                              accept=".pdf,.doc,.docx"
                              name={name}
                              ref={ref}
                              onBlur={onBlur}
                              onChange={(e) => {
                                onChange(e.target.files);
                              }}
                              disabled={isSigningUp}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSigningUp}
                  >
                    {isSigningUp ? 'Creating Account...' : 'Create Account'}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="institution">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Institution Sign Up</CardTitle>
              <CardDescription>
                Register your institution to connect with talent and learners.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...institutionForm}>
                <form
                  onSubmit={institutionForm.handleSubmit(onInstitutionSignupSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={institutionForm.control}
                    name="institutionName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Institution Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. State University"
                            {...field}
                            disabled={isSigningUp}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={institutionForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="contact@institution.edu"
                            {...field}
                            type="email"
                            disabled={isSigningUp}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={institutionForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="••••••••"
                            {...field}
                            type="password"
                            disabled={isSigningUp}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSigningUp}
                  >
                    {isSigningUp ? 'Creating Account...' : 'Create Institution Account'}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
    

    

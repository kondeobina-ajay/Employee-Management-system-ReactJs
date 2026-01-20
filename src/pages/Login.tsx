import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { toast } from '@/hooks/use-toast';
import { Users, Lock, Mail, Eye, EyeOff, Phone } from 'lucide-react';

// Validation schemas
const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const signupSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  phoneNumber: z.string().optional(),
});

// Form types
type LoginFormData = z.infer<typeof loginSchema>;
type SignupFormData = z.infer<typeof signupSchema>;

export default function AuthPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSignup, setIsSignup] = useState(false);

  const form = useForm<LoginFormData | SignupFormData>({
    resolver: zodResolver(isSignup ? signupSchema : loginSchema),
    defaultValues: isSignup
      ? { email: '', password: '', username: '', phoneNumber: '' }
      : { email: '', password: '' },
  });

  const onSubmit = async (data: LoginFormData | SignupFormData) => {
    setIsLoading(true);
  
    try {
      const url = isSignup
        ? 'https://localhost:7294/api/Auth/signup'
        : 'https://localhost:7294/api/Auth/login';
  
      const payload = isSignup
        ? {
            email: data.email,
            Username: (data as SignupFormData).username,
            PhoneNumber: (data as SignupFormData).phoneNumber,
            PasswordHash: data.password,
          }
        : {
            email: data.email,
            PasswordHash: data.password,
          };
  
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
  
      const result = await response.json();
      console.log('Backend response:', result);
  
      if (result.success === false) {
        toast({
          title: isSignup ? 'Signup Failed' : 'Login Failed',
          description: result.message,
          variant: 'destructive',
        });
        return;
      }
  
      // ======== LOGIN FLOW ==========
      if (!isSignup) {
        if (!result.token || !result.manager) {
          toast({
            title: 'Login Failed',
            description: 'Invalid login response',
            variant: 'destructive',
          });
          return;
        }
  
        localStorage.setItem('jwtToken', result.token);
        localStorage.setItem('jwtTokenExpiry', result.tokenExpiry);
  
        await login(result.manager.email, result.token);
  
        toast({
          title: 'Welcome!',
          description: result.message,
        });
  
        return navigate('/dashboard');
      }
  
      // ======== SIGNUP FLOW — AUTO LOGIN ==========
      if (isSignup) {
        if (!result.token || !result.manager) {
          toast({
            title: 'Signup Failed',
            description:
              'Signup succeeded, but token is missing. Fix backend / return token.',
            variant: 'destructive',
          });
          return;
        }
  
        localStorage.setItem('jwtToken', result.token);
        localStorage.setItem('jwtTokenExpiry', result.tokenExpiry);
  
        await login(result.manager.username, result.token);
  
        toast({
          title: 'Account Created!',
          description: 'Redirecting to dashboard...',
        });
  
        return navigate('/dashboard');
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Server unreachable. Check HTTPS or port.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };
  

  return (
    <div className="min-h-screen flex">
      {/* Left Banner */}
      <div className="hidden lg:flex lg:w-1/2 gradient-primary items-center justify-center p-12">
        <div className="max-w-md text-center animate-fade-in">
          <div className="mb-8 flex justify-center">
            <div className="rounded-2xl bg-primary-foreground/10 p-6 backdrop-blur-sm">
              <Users className="h-16 w-16 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-primary-foreground mb-4">
            Employee Management System
          </h1>
          <p className="text-lg text-primary-foreground/80">
            Streamline your HR operations with our comprehensive employee
            management solution.
          </p>
        </div>
      </div>

      {/* Right Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8 animate-slide-up">
          <div>
            <h2 className="text-3xl font-bold text-foreground">
              {isSignup ? 'Create an Account' : 'Welcome back'}
            </h2>
            <p className="mt-2 text-muted-foreground">
              {isSignup
                ? 'Fill in your details to sign up'
                : 'Sign in to your account to continue'}
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Email */}
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email address</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          type="email"
                          placeholder="name@company.com"
                          className="pl-10 h-12"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Username (signup only) */}
              {isSignup && (
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Username</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Users className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            type="text"
                            placeholder="Your username"
                            className="pl-10 h-12"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Phone Number (signup only) */}
              {isSignup && (
                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            type="text"
                            placeholder="Optional"
                            className="pl-10 h-12"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Password */}
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          type={showPassword ? 'text' : 'password'}
                          placeholder="••••••••"
                          className="pl-10 pr-10 h-12"
                          {...field}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <Eye className="h-4 w-4 text-muted-foreground" />
                          )}
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                variant="gradient"
                size="xl"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading
                  ? isSignup
                    ? 'Signing up...'
                    : 'Signing in...'
                  : isSignup
                  ? 'Sign up'
                  : 'Sign in'}
              </Button>
            </form>
          </Form>

          <p className="text-center text-sm text-muted-foreground">
            {isSignup ? (
              <>
                Already have an account?{' '}
                <Button variant="link" onClick={() => setIsSignup(false)}>
                  Login
                </Button>
              </>
            ) : (
              <>
                Demo credentials: any email + password (min 6 chars) <br />
                No account?{' '}
                <Button variant="link" onClick={() => setIsSignup(true)}>
                  Sign up
                </Button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

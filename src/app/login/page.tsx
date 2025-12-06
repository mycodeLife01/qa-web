'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/ui/loading';
import { Bot, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { LoginRequest } from '@/lib/api';

const loginSchema = z.object({
  username: z.string().min(4, '用户名至少需要4个字符'),
  password: z.string().min(8, '密码至少需要8个字符'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const LoginPage: React.FC = () => {
  const router = useRouter();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setIsLoading(true);
      setError(null);

      // 后端期望小写字段名
      const loginData: LoginRequest = {
        username: data.username,
        password: data.password
      };

      await login(loginData);
      router.push('/');
    } catch (err: any) {
      const errorMessage = err.response?.data?.msg || err.message || '登录失败，请检查用户名和密码';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-md w-full space-y-8'>
        {/* Header */}
        <div className='text-center'>
          <Link href='/' className='flex items-center justify-center space-x-2 mb-6'>
            <div className='w-10 h-10 bg-primary rounded-lg flex items-center justify-center'>
              <Bot className='w-6 h-6 text-primary-foreground' />
            </div>
            <span className='text-2xl font-bold'>QA Agent</span>
          </Link>
          <h2 className='text-3xl font-bold text-gray-900'>欢迎回来</h2>
          <p className='mt-2 text-gray-600'>登录您的账户以继续使用智能问答服务</p>
        </div>

        {/* Login Form */}
        <Card>
          <CardHeader>
            <CardTitle>登录账户</CardTitle>
            <CardDescription>
              输入您的用户名和密码以访问您的账户
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
              {/* Error Message */}
              {error && (
                <div className='bg-destructive/10 border border-destructive/20 text-destructive p-3 rounded-lg flex items-center space-x-2'>
                  <AlertCircle className='w-4 h-4' />
                  <span className='text-sm'>{error}</span>
                </div>
              )}

              {/* Username Field */}
              <div className='space-y-2'>
                <label htmlFor='username' className='text-sm font-medium text-gray-700'>
                  用户名
                </label>
                <Input
                  id='username'
                  type='text'
                  placeholder='请输入用户名'
                  {...register('username')}
                  className={errors.username ? 'border-destructive' : ''}
                />
                {errors.username && (
                  <p className='text-sm text-destructive'>{errors.username.message}</p>
                )}
              </div>

              {/* Password Field */}
              <div className='space-y-2'>
                <label htmlFor='password' className='text-sm font-medium text-gray-700'>
                  密码
                </label>
                <div className='relative'>
                  <Input
                    id='password'
                    type={showPassword ? 'text' : 'password'}
                    placeholder='请输入密码'
                    {...register('password')}
                    className={errors.password ? 'border-destructive pr-10' : 'pr-10'}
                  />
                  <button
                    type='button'
                    onClick={() => setShowPassword(!showPassword)}
                    className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600'
                  >
                    {showPassword ? (
                      <EyeOff className='w-4 h-4' />
                    ) : (
                      <Eye className='w-4 h-4' />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className='text-sm text-destructive'>{errors.password.message}</p>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type='submit'
                className='w-full'
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <LoadingSpinner size='sm' className='mr-2' />
                    登录中...
                  </>
                ) : (
                  '登录'
                )}
              </Button>
            </form>

            {/* Links */}
            <div className='mt-6 text-center'>
              <p className='text-sm text-gray-600'>
                还没有账户？{' '}
                <Link href='/register' className='font-medium text-primary hover:underline'>
                  立即注册
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Features */}
        <div className='text-center space-y-4'>
          <div className='flex justify-center space-x-8 text-sm text-gray-600'>
            <div className='flex items-center space-x-1'>
              <div className='w-4 h-4 bg-green-500 rounded-full'></div>
              <span>安全加密</span>
            </div>
            <div className='flex items-center space-x-1'>
              <div className='w-4 h-4 bg-blue-500 rounded-full'></div>
              <span>快速响应</span>
            </div>
            <div className='flex items-center space-x-1'>
              <div className='w-4 h-4 bg-purple-500 rounded-full'></div>
              <span>24/7 支持</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
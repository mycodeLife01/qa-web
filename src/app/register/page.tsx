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
import { Bot, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import { RegisterRequest } from '@/lib/api';
import { isValidEmail } from '@/lib/utils';

const registerSchema = z.object({
  username: z.string()
    .min(4, '用户名至少需要4个字符')
    .max(20, '用户名不能超过20个字符')
    .regex(/^[a-zA-Z0-9_]+$/, '用户名只能包含字母、数字和下划线'),
  email: z.string()
    .min(1, '邮箱地址不能为空')
    .email('请输入有效的邮箱地址'),
  password: z.string()
    .min(8, '密码至少需要8个字符')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, '密码必须包含大小写字母和数字'),
  confirmPassword: z.string()
    .min(1, '请确认密码'),
}).refine((data) => data.password === data.confirmPassword, {
  message: '两次输入的密码不一致',
  path: ['confirmPassword'],
});

type RegisterFormData = z.infer<typeof registerSchema>;

const RegisterPage: React.FC = () => {
  const router = useRouter();
  const { register: registerUser } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const password = watch('password');

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setIsLoading(true);
      setError(null);

      const { confirmPassword, ...registerData } = data;

      // 后端期望小写字段名
      const registerRequest: RegisterRequest = {
        username: registerData.username,
        password: registerData.password,
        email: registerData.email
      };

      await registerUser(registerRequest);
      router.push('/');
    } catch (err: any) {
      const errorMessage = err.response?.data?.msg || err.message || '注册失败，请稍后重试';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const getPasswordStrength = (password: string) => {
    if (!password) return { strength: 0, text: '', color: '' };

    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;

    const levels = [
      { strength: 0, text: '很弱', color: 'text-red-500' },
      { strength: 1, text: '弱', color: 'text-orange-500' },
      { strength: 2, text: '一般', color: 'text-yellow-500' },
      { strength: 3, text: '强', color: 'text-blue-500' },
      { strength: 4, text: '很强', color: 'text-green-500' },
      { strength: 5, text: '非常强', color: 'text-green-600' },
    ];

    return levels[Math.min(strength, 5)];
  };

  const passwordStrength = getPasswordStrength(password || '');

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
          <h2 className='text-3xl font-bold text-gray-900'>创建账户</h2>
          <p className='mt-2 text-gray-600'>注册您的账户，开始智能问答之旅</p>
        </div>

        {/* Register Form */}
        <Card>
          <CardHeader>
            <CardTitle>注册新账户</CardTitle>
            <CardDescription>
              填写以下信息创建您的账户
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

              {/* Email Field */}
              <div className='space-y-2'>
                <label htmlFor='email' className='text-sm font-medium text-gray-700'>
                  邮箱地址
                </label>
                <Input
                  id='email'
                  type='email'
                  placeholder='请输入邮箱地址'
                  {...register('email')}
                  className={errors.email ? 'border-destructive' : ''}
                />
                {errors.email && (
                  <p className='text-sm text-destructive'>{errors.email.message}</p>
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

                {/* Password Strength Indicator */}
                {password && (
                  <div className='space-y-1'>
                    <div className='flex items-center justify-between text-xs'>
                      <span className={passwordStrength.color}>密码强度：{passwordStrength.text}</span>
                    </div>
                    <div className='w-full bg-gray-200 rounded-full h-1'>
                      <div
                        className={`h-1 rounded-full transition-all duration-300 ${
                          passwordStrength.strength <= 1 ? 'bg-red-500' :
                          passwordStrength.strength <= 2 ? 'bg-orange-500' :
                          passwordStrength.strength <= 3 ? 'bg-yellow-500' :
                          passwordStrength.strength <= 4 ? 'bg-blue-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${(passwordStrength.strength / 5) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm Password Field */}
              <div className='space-y-2'>
                <label htmlFor='confirmPassword' className='text-sm font-medium text-gray-700'>
                  确认密码
                </label>
                <div className='relative'>
                  <Input
                    id='confirmPassword'
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder='请再次输入密码'
                    {...register('confirmPassword')}
                    className={errors.confirmPassword ? 'border-destructive pr-10' : 'pr-10'}
                  />
                  <button
                    type='button'
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600'
                  >
                    {showConfirmPassword ? (
                      <EyeOff className='w-4 h-4' />
                    ) : (
                      <Eye className='w-4 h-4' />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className='text-sm text-destructive'>{errors.confirmPassword.message}</p>
                )}
                {password && watch('confirmPassword') && !errors.confirmPassword && (
                  <div className='flex items-center space-x-1 text-sm text-green-600'>
                    <CheckCircle className='w-4 h-4' />
                    <span>密码匹配</span>
                  </div>
                )}
              </div>

              {/* Terms and Privacy */}
              <div className='text-xs text-gray-500'>
                注册即表示您同意我们的{' '}
                <Link href='/terms' className='text-primary hover:underline'>
                  服务条款
                </Link>{' '}
                和{' '}
                <Link href='/privacy' className='text-primary hover:underline'>
                  隐私政策
                </Link>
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
                    注册中...
                  </>
                ) : (
                  '创建账户'
                )}
              </Button>
            </form>

            {/* Links */}
            <div className='mt-6 text-center'>
              <p className='text-sm text-gray-600'>
                已有账户？{' '}
                <Link href='/login' className='font-medium text-primary hover:underline'>
                  立即登录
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
              <span>免费试用</span>
            </div>
            <div className='flex items-center space-x-1'>
              <div className='w-4 h-4 bg-blue-500 rounded-full'></div>
              <span>快速上手</span>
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

export default RegisterPage;
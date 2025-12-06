'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import {
  Bot,
  Upload,
  History,
  User,
  LogOut,
  Menu,
  X,
  Settings,
  Home
} from 'lucide-react';

const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
    setIsMobileMenuOpen(false);
  };

  const navItems = [
    { href: '/', label: '首页', icon: Home },
    { href: '/upload', label: '上传文档', icon: Upload },
    { href: '/chat', label: '智能问答', icon: Bot },
    { href: '/history', label: '历史记录', icon: History },
  ];

  const adminNavItems = [
    { href: '/admin/users', label: '用户管理', icon: User },
    { href: '/admin/settings', label: '系统设置', icon: Settings },
  ];

  return (
    <nav className='border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='flex justify-between h-16'>
          {/* Logo和主要导航 */}
          <div className='flex items-center space-x-8'>
            {/* Logo */}
            <Link href='/' className='flex items-center space-x-2'>
              <div className='w-8 h-8 bg-primary rounded-lg flex items-center justify-center'>
                <Bot className='w-5 h-5 text-primary-foreground' />
              </div>
              <span className='text-xl font-bold'>QA Agent</span>
            </Link>

            {/* 桌面端导航 */}
            <div className='hidden md:flex items-center space-x-1'>
              {isAuthenticated && navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant='ghost'
                    className='flex items-center space-x-2 h-9'
                  >
                    <item.icon className='w-4 h-4' />
                    <span>{item.label}</span>
                  </Button>
                </Link>
              ))}

              {/* 管理员导航 */}
              {isAuthenticated && user?.role === 'admin' && (
                <div className='border-l mx-2'></div>
              )}
              {isAuthenticated && user?.role === 'admin' && adminNavItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant='ghost'
                    className='flex items-center space-x-2 h-9'
                  >
                    <item.icon className='w-4 h-4' />
                    <span>{item.label}</span>
                  </Button>
                </Link>
              ))}
            </div>
          </div>

          {/* 右侧用户菜单 */}
          <div className='flex items-center space-x-4'>
            {isAuthenticated ? (
              <>
                {/* 桌面端用户菜单 */}
                <div className='hidden md:flex items-center space-x-2'>
                  <div className='flex items-center space-x-2 px-3 py-2 rounded-lg bg-muted'>
                    <User className='w-4 h-4' />
                    <span className='text-sm font-medium'>{user?.username}</span>
                  </div>
                  <Button
                    variant='ghost'
                    size='icon'
                    onClick={handleLogout}
                    className='h-9 w-9'
                  >
                    <LogOut className='w-4 h-4' />
                  </Button>
                </div>

                {/* 移动端菜单按钮 */}
                <Button
                  variant='ghost'
                  size='icon'
                  className='md:hidden'
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                  {isMobileMenuOpen ? (
                    <X className='w-5 h-5' />
                  ) : (
                    <Menu className='w-5 h-5' />
                  )}
                </Button>
              </>
            ) : (
              <div className='flex items-center space-x-2'>
                <Link href='/login'>
                  <Button variant='ghost' className='h-9'>
                    登录
                  </Button>
                </Link>
                <Link href='/register'>
                  <Button className='h-9'>
                    注册
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* 移动端菜单 */}
        {isMobileMenuOpen && isAuthenticated && (
          <div className='md:hidden border-t py-4 space-y-2'>
            <div className='flex items-center justify-between px-3 py-2'>
              <div className='flex items-center space-x-2'>
                <User className='w-4 h-4' />
                <span className='text-sm font-medium'>{user?.username}</span>
              </div>
              <Button
                variant='ghost'
                size='icon'
                onClick={handleLogout}
                className='h-8 w-8'
              >
                <LogOut className='w-4 h-4' />
              </Button>
            </div>

            <div className='space-y-1 pt-2'>
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setIsMobileMenuOpen(false)}>
                  <Button
                    variant='ghost'
                    className='w-full justify-start space-x-2 h-9 px-3'
                  >
                    <item.icon className='w-4 h-4' />
                    <span>{item.label}</span>
                  </Button>
                </Link>
              ))}

              {/* 管理员导航 */}
              {user?.role === 'admin' && (
                <>
                  <div className='border-t my-2'></div>
                  {adminNavItems.map((item) => (
                    <Link key={item.href} href={item.href} onClick={() => setIsMobileMenuOpen(false)}>
                      <Button
                        variant='ghost'
                        className='w-full justify-start space-x-2 h-9 px-3'
                      >
                        <item.icon className='w-4 h-4' />
                        <span>{item.label}</span>
                      </Button>
                    </Link>
                  ))}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
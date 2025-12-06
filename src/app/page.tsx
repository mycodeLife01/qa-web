'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import {
  Bot,
  Upload,
  MessageSquare,
  FileText,
  Zap,
  Shield,
  ArrowRight,
  Star,
  CheckCircle
} from 'lucide-react';

const HomePage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: FileText,
      title: '文档上传',
      description: '支持多种文档格式，一键上传即可开始智能问答',
      color: 'text-blue-600'
    },
    {
      icon: Bot,
      title: 'AI智能问答',
      description: '基于先进AI技术，精准理解文档内容并提供答案',
      color: 'text-green-600'
    },
    {
      icon: MessageSquare,
      title: '自然对话',
      description: '支持自然语言交互，让问答像聊天一样简单',
      color: 'text-purple-600'
    },
    {
      icon: Shield,
      title: '安全可靠',
      description: '数据加密传输，严格保护您的隐私和信息安全',
      color: 'text-red-600'
    },
    {
      icon: Zap,
      title: '快速响应',
      description: '毫秒级响应速度，即时获得您需要的答案',
      color: 'text-yellow-600'
    },
    {
      icon: Star,
      title: '持续学习',
      description: 'AI模型持续优化，提供更准确、更智能的回答',
      color: 'text-indigo-600'
    }
  ];

  const stats = [
    { number: '10K+', label: '活跃用户' },
    { number: '100K+', label: '处理文档' },
    { number: '1M+', label: '问答次数' },
    { number: '99.9%', label: '服务可用性' }
  ];

  const pricingPlans = [
    {
      name: '免费版',
      price: '¥0',
      description: '适合个人用户试用',
      features: [
        '每月10次问答',
        '最大5MB文档',
        '基础功能支持',
        '社区支持'
      ],
      buttonText: '免费开始',
      buttonVariant: 'outline' as const,
      popular: false
    },
    {
      name: '专业版',
      price: '¥29',
      period: '/月',
      description: '适合专业用户和小团队',
      features: [
        '无限问答次数',
        '最大100MB文档',
        '高级功能支持',
        '优先客服支持',
        '数据分析报表',
        'API访问权限'
      ],
      buttonText: '立即升级',
      buttonVariant: 'default' as const,
      popular: true
    },
    {
      name: '企业版',
      price: '¥99',
      period: '/月',
      description: '适合大型企业和团队',
      features: [
        '无限问答次数',
        '无限文档大小',
        '企业级功能',
        '专属客服支持',
        '定制化部署',
        '高级安全认证'
      ],
      buttonText: '联系销售',
      buttonVariant: 'outline' as const,
      popular: false
    }
  ];

  return (
    <div className='min-h-screen flex flex-col'>
      <Navbar />

      <main className='flex-1'>
        {/* Hero Section */}
        <section className='relative bg-gradient-to-br from-blue-50 via-white to-purple-50 py-20'>
          <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
            <div className='text-center'>
              <h1 className='text-4xl md:text-6xl font-bold text-gray-900 mb-6 animate-fade-in'>
                智能问答助手
                <span className='text-primary'>，让文档活起来</span>
              </h1>
              <p className='text-xl text-gray-600 mb-8 max-w-3xl mx-auto animate-slide-up'>
                基于最先进的AI技术，上传文档即可开始智能问答。
                告别繁琐的信息检索，让答案触手可及。
              </p>
              <div className='flex flex-col sm:flex-row gap-4 justify-center animate-scale-in'>
                {isAuthenticated ? (
                  <>
                    <Link href='/upload'>
                      <Button size='lg' className='px-8 py-3 text-lg'>
                        上传文档
                        <ArrowRight className='ml-2 w-5 h-5' />
                      </Button>
                    </Link>
                    <Link href='/chat'>
                      <Button variant='outline' size='lg' className='px-8 py-3 text-lg'>
                        开始问答
                      </Button>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href='/register'>
                      <Button size='lg' className='px-8 py-3 text-lg'>
                        立即体验
                        <ArrowRight className='ml-2 w-5 h-5' />
                      </Button>
                    </Link>
                    <Link href='/login'>
                      <Button variant='outline' size='lg' className='px-8 py-3 text-lg'>
                        登录使用
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className='py-20 bg-white'>
          <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
            <div className='text-center mb-16'>
              <h2 className='text-3xl md:text-4xl font-bold text-gray-900 mb-4'>
                为什么选择 QA Agent？
              </h2>
              <p className='text-xl text-gray-600 max-w-2xl mx-auto'>
                我们提供最先进的AI技术和用户体验，让文档问答变得简单高效
              </p>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'>
              {features.map((feature, index) => (
                <Card key={index} className='border-0 shadow-lg hover:shadow-xl transition-shadow duration-300'>
                  <CardHeader>
                    <div className={`w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center mb-4 ${feature.color}`}>
                      <feature.icon className='w-6 h-6' />
                    </div>
                    <CardTitle className='text-xl'>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className='text-gray-600 text-base leading-relaxed'>
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className='py-16 bg-muted/30'>
          <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-8 text-center'>
              {stats.map((stat, index) => (
                <div key={index}>
                  <div className='text-3xl md:text-4xl font-bold text-primary mb-2'>
                    {stat.number}
                  </div>
                  <div className='text-gray-600'>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className='py-20 bg-white'>
          <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
            <div className='text-center mb-16'>
              <h2 className='text-3xl md:text-4xl font-bold text-gray-900 mb-4'>
                简单三步，开始智能问答
              </h2>
              <p className='text-xl text-gray-600'>
                无需复杂操作，轻松上手使用
              </p>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-3 gap-8'>
              <div className='text-center'>
                <div className='w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6'>
                  <div className='w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold'>
                    1
                  </div>
                </div>
                <h3 className='text-xl font-semibold mb-4'>上传文档</h3>
                <p className='text-gray-600'>
                  支持PDF、Word、图片等多种格式，拖拽即可上传
                </p>
              </div>

              <div className='text-center'>
                <div className='w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6'>
                  <div className='w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center text-xl font-bold'>
                    2
                  </div>
                </div>
                <h3 className='text-xl font-semibold mb-4'>提出问题</h3>
                <p className='text-gray-600'>
                  使用自然语言描述您的问题，AI会智能理解
                </p>
              </div>

              <div className='text-center'>
                <div className='w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6'>
                  <div className='w-10 h-10 bg-purple-600 text-white rounded-full flex items-center justify-center text-xl font-bold'>
                    3
                  </div>
                </div>
                <h3 className='text-xl font-semibold mb-4'>获得答案</h3>
                <p className='text-gray-600'>
                  即时获得精准答案，并支持追问和深入探讨
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className='py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white'>
          <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center'>
            <h2 className='text-3xl md:text-4xl font-bold mb-6'>
              准备好体验智能问答的魅力了吗？
            </h2>
            <p className='text-xl mb-8 text-blue-100'>
              立即开始，让文档处理变得更加高效
            </p>
            {isAuthenticated ? (
              <Link href='/upload'>
                <Button size='lg' variant='secondary' className='px-8 py-3 text-lg'>
                  上传第一个文档
                  <ArrowRight className='ml-2 w-5 h-5' />
                </Button>
              </Link>
            ) : (
              <Link href='/register'>
                <Button size='lg' variant='secondary' className='px-8 py-3 text-lg'>
                  免费试用
                  <ArrowRight className='ml-2 w-5 h-5' />
                </Button>
              </Link>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default HomePage;
import React from 'react';
import Link from 'next/link';
import { Github, Mail, Bot } from 'lucide-react';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className='border-t bg-muted/30'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12'>
        <div className='grid grid-cols-1 md:grid-cols-4 gap-8'>
          {/* 品牌信息 */}
          <div className='col-span-1 md:col-span-2'>
            <div className='flex items-center space-x-2 mb-4'>
              <div className='w-8 h-8 bg-primary rounded-lg flex items-center justify-center'>
                <Bot className='w-5 h-5 text-primary-foreground' />
              </div>
              <span className='text-xl font-bold'>QA Agent</span>
            </div>
            <p className='text-muted-foreground mb-4 max-w-md'>
              基于AI的智能文档问答系统，让信息检索变得更加高效便捷。
              上传文档，提问，即可获得精准答案。
            </p>
            <div className='flex space-x-4'>
              <a
                href='https://github.com'
                target='_blank'
                rel='noopener noreferrer'
                className='text-muted-foreground hover:text-foreground transition-colors'
              >
                <Github className='w-5 h-5' />
              </a>
              <a
                href='mailto:support@qaagent.com'
                className='text-muted-foreground hover:text-foreground transition-colors'
              >
                <Mail className='w-5 h-5' />
              </a>
            </div>
          </div>

          {/* 产品功能 */}
          <div>
            <h3 className='font-semibold mb-4'>产品功能</h3>
            <ul className='space-y-2 text-sm'>
              <li>
                <Link href='/upload' className='text-muted-foreground hover:text-foreground transition-colors'>
                  文档上传
                </Link>
              </li>
              <li>
                <Link href='/chat' className='text-muted-foreground hover:text-foreground transition-colors'>
                  智能问答
                </Link>
              </li>
              <li>
                <Link href='/history' className='text-muted-foreground hover:text-foreground transition-colors'>
                  历史记录
                </Link>
              </li>
              <li>
                <Link href='/api-docs' className='text-muted-foreground hover:text-foreground transition-colors'>
                  API文档
                </Link>
              </li>
            </ul>
          </div>

          {/* 帮助支持 */}
          <div>
            <h3 className='font-semibold mb-4'>帮助支持</h3>
            <ul className='space-y-2 text-sm'>
              <li>
                <Link href='/help' className='text-muted-foreground hover:text-foreground transition-colors'>
                  使用指南
                </Link>
              </li>
              <li>
                <Link href='/faq' className='text-muted-foreground hover:text-foreground transition-colors'>
                  常见问题
                </Link>
              </li>
              <li>
                <Link href='/contact' className='text-muted-foreground hover:text-foreground transition-colors'>
                  联系我们
                </Link>
              </li>
              <li>
                <Link href='/privacy' className='text-muted-foreground hover:text-foreground transition-colors'>
                  隐私政策
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className='border-t mt-8 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-muted-foreground'>
          <p>
            © {currentYear} QA Agent. All rights reserved.
          </p>
          <div className='flex items-center space-x-4 mt-4 md:mt-0'>
            <span>Built with ❤️ by QA Agent Team</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
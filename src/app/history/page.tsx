'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient, FileInfo } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/ui/loading';
import { formatFileSize, getFileType, getFileTypeIcon, formatDate } from '@/lib/utils';
import Navbar from '@/components/layout/Navbar';
import {
  History,
  FileText,
  MessageCircle,
  Calendar,
  Search,
  Filter,
  Download,
  Trash2,
  Eye
} from 'lucide-react';

interface ChatHistory {
  id: string;
  fileName: string;
  fileHash: string;
  lastMessage: string;
  messageCount: number;
  lastActive: string;
}

const HistoryPage: React.FC = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [files, setFiles] = useState<FileInfo[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatHistory[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'messages'>('date');

  useEffect(() => {
    // 等待认证状态加载完成
    if (authLoading) return;

    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    loadHistory();
  }, [isAuthenticated, authLoading, router]);

  const loadHistory = async () => {
    try {
      setPageLoading(true);
      const userFiles = await apiClient.getUserFiles();
      setFiles(userFiles);

      // 模拟聊天历史数据 - 在实际应用中，这些数据应该从后端获取
      const mockHistory: ChatHistory[] = userFiles.map((file, index) => ({
        id: `history-${index}`,
        fileName: file.file_name,
        fileHash: file.content_hash,
        lastMessage: `关于"${file.file_name}"的最后一条对话消息`,
        messageCount: Math.floor(Math.random() * 20) + 1,
        lastActive: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
      }));

      setChatHistory(mockHistory);
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setPageLoading(false);
    }
  };

  const filteredHistory = chatHistory
    .filter(item =>
      item.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.lastMessage.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.lastActive).getTime() - new Date(a.lastActive).getTime();
        case 'name':
          return a.fileName.localeCompare(b.fileName);
        case 'messages':
          return b.messageCount - a.messageCount;
        default:
          return 0;
      }
    });

  const handleViewChat = (fileHash: string) => {
    router.push(`/chat?file=${fileHash}`);
  };

  const handleDeleteHistory = async (historyId: string, fileName: string) => {
    if (!confirm(`确定要删除"${fileName}"的聊天历史吗？`)) {
      return;
    }

    try {
      // 在实际应用中，这里应该调用删除聊天历史的API
      setChatHistory(prev => prev.filter(item => item.id !== historyId));
    } catch (error) {
      console.error('Failed to delete history:', error);
    }
  };

  if (authLoading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <LoadingSpinner size='lg' />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <LoadingSpinner size='lg' />
      </div>
    );
  }

  return (
    <div className='min-h-screen flex flex-col'>
      <Navbar />

      <main className='flex-1 py-8'>
        <div className='max-w-6xl mx-auto px-4 sm:px-6 lg:px-8'>
          {/* Header */}
          <div className='mb-8'>
            <div className='flex items-center space-x-2 mb-4'>
              <History className='w-8 h-8 text-primary' />
              <h1 className='text-3xl font-bold text-gray-900'>聊天历史</h1>
            </div>
            <p className='text-lg text-gray-600'>
              查看您的问答历史记录，快速访问之前的对话
            </p>
          </div>

          {/* Search and Filters */}
          <Card className='mb-6'>
            <CardContent className='p-4'>
              <div className='flex flex-col sm:flex-row gap-4'>
                <div className='flex-1 relative'>
                  <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4' />
                  <input
                    type='text'
                    placeholder='搜索文档名称或对话内容...'
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className='w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent'
                  />
                </div>
                <div className='flex items-center space-x-2'>
                  <Filter className='w-4 h-4 text-gray-500' />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className='px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent'
                  >
                    <option value='date'>按时间排序</option>
                    <option value='name'>按名称排序</option>
                    <option value='messages'>按消息数排序</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* History List */}
          {pageLoading ? (
            <div className='flex items-center justify-center py-12'>
              <LoadingSpinner size='lg' />
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className='text-center py-12'>
              <History className='w-16 h-16 text-gray-300 mx-auto mb-4' />
              <h3 className='text-lg font-medium text-gray-900 mb-2'>
                {searchTerm ? '没有找到匹配的记录' : '还没有聊天历史'}
              </h3>
              <p className='text-gray-500 mb-6'>
                {searchTerm
                  ? '尝试使用不同的搜索关键词'
                  : '开始与AI助手对话，您的聊天记录将显示在这里'
                }
              </p>
              {!searchTerm && (
                <Button onClick={() => router.push('/chat')}>
                  <MessageCircle className='w-4 h-4 mr-2' />
                  开始对话
                </Button>
              )}
            </div>
          ) : (
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
              {filteredHistory.map((item) => (
                <Card key={item.id} className='hover:shadow-md transition-shadow'>
                  <CardHeader className='pb-3'>
                    <div className='flex items-start justify-between'>
                      <div className='flex items-center space-x-2 flex-1 min-w-0'>
                        <span className='text-lg flex-shrink-0'>
                          {getFileTypeIcon(item.fileName)}
                        </span>
                        <div className='flex-1 min-w-0'>
                          <CardTitle className='text-base truncate' title={item.fileName}>
                            {item.fileName}
                          </CardTitle>
                          <CardDescription className='text-xs'>
                            <Calendar className='w-3 h-3 inline mr-1' />
                            {formatDate(item.lastActive)}
                          </CardDescription>
                        </div>
                      </div>
                      <div className='flex items-center space-x-1 text-sm text-gray-500'>
                        <MessageCircle className='w-3 h-3' />
                        <span>{item.messageCount}</span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className='text-sm text-gray-600 mb-4 line-clamp-2'>
                      {item.lastMessage}
                    </p>
                    <div className='flex items-center justify-between'>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() => handleViewChat(item.fileHash)}
                      >
                        <Eye className='w-3 h-3 mr-1' />
                        查看对话
                      </Button>
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={() => handleDeleteHistory(item.id, item.fileName)}
                        className='text-destructive hover:text-destructive hover:bg-destructive/10'
                      >
                        <Trash2 className='w-3 h-3' />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Statistics */}
          {!pageLoading && chatHistory.length > 0 && (
            <div className='mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4'>
              <Card>
                <CardContent className='p-4 text-center'>
                  <div className='text-2xl font-bold text-primary mb-1'>
                    {chatHistory.length}
                  </div>
                  <div className='text-sm text-gray-600'>文档对话</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className='p-4 text-center'>
                  <div className='text-2xl font-bold text-primary mb-1'>
                    {chatHistory.reduce((sum, item) => sum + item.messageCount, 0)}
                  </div>
                  <div className='text-sm text-gray-600'>总消息数</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className='p-4 text-center'>
                  <div className='text-2xl font-bold text-primary mb-1'>
                    {files.length}
                  </div>
                  <div className='text-sm text-gray-600'>已上传文档</div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default HistoryPage;
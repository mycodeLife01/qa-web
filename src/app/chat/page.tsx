'use client';

import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/ui/loading';
import { formatFileSize, getFileTypeIcon, copyToClipboard } from '@/lib/utils';
import Navbar from '@/components/layout/Navbar';
import {
  Send,
  Bot,
  User,
  FileText,
  Copy,
  Check,
  MessageCircle,
  Trash2,
  AlertCircle,
  Upload
} from 'lucide-react';

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  fileName?: string;
}

interface FileInfo {
  content_hash: string;
  file_name: string;
  file_size: number;
  file_type: string;
  created_at: string;
}

function ChatContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const fileHash = searchParams.get('file');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [files, setFiles] = useState<FileInfo[]>([]);
  const [selectedFile, setSelectedFile] = useState<string>(fileHash || '');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isFilesLoading, setIsFilesLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 清理 timeout 防止内存泄漏
  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    // 等待认证状态加载完成
    if (isLoading) return;

    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    loadFiles();
    if (fileHash) {
      setSelectedFile(fileHash);
    }
  }, [isAuthenticated, isLoading, router, fileHash]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadFiles = async () => {
    try {
      setIsFilesLoading(true);
      const userFiles = await apiClient.getUserFiles();
      setFiles(userFiles);

      // 如果没有选择的文件且有文件，选择第一个
      if (!selectedFile && userFiles.length > 0) {
        setSelectedFile(userFiles[0].content_hash);
      }
    } catch (err) {
      console.error('Failed to load files:', err);
      setError('加载文件列表失败');
    } finally {
      setIsFilesLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !selectedFile) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage.trim(),
      timestamp: new Date(),
      fileName: files.find(f => f.content_hash === selectedFile)?.file_name
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsSending(true);
    setError(null);

    try {
      const response = await apiClient.askQuestion({
        question: inputMessage.trim(),
        file_content_hash: selectedFile
      });

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: response.answer,
        timestamp: new Date(),
        fileName: files.find(f => f.content_hash === selectedFile)?.file_name
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err: any) {
      setError(err.response?.data?.msg || err.response?.data?.message || '发送消息失败，请稍后重试');

      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: '抱歉，我暂时无法回答这个问题。请稍后重试或重新表述您的问题。',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsSending(false);
    }
  };

  const handleCopyMessage = useCallback(async (messageId: string, content: string) => {
    const success = await copyToClipboard(content);
    if (success) {
      setCopiedMessageId(messageId);
      // 清除之前的 timeout
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = setTimeout(() => {
        setCopiedMessageId(null);
        copyTimeoutRef.current = null;
      }, 2000);
    }
  }, []);

  const handleClearChat = () => {
    if (confirm('确定要清空聊天记录吗？')) {
      setMessages([]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const selectedFileInfo = files.find(f => f.content_hash === selectedFile);

  if (isLoading) {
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

      <main className='flex-1 flex'>
        {/* Sidebar */}
        <div className='w-80 border-r bg-gray-50 flex flex-col'>
          <div className='p-4 border-b bg-white'>
            <div className='flex items-center justify-between mb-4'>
              <h2 className='font-semibold text-lg'>文档列表</h2>
              <Button
                variant='outline'
                size='sm'
                onClick={() => router.push('/upload')}
              >
                <Upload className='w-4 h-4 mr-1' />
                上传
              </Button>
            </div>

            {selectedFileInfo && (
              <div className='bg-blue-50 border border-blue-200 rounded-lg p-3'>
                <div className='flex items-center space-x-2 text-sm text-blue-800'>
                  <FileText className='w-4 h-4' />
                  <span className='font-medium truncate'>{selectedFileInfo.file_name}</span>
                </div>
                <div className='text-xs text-blue-600 mt-1'>
                  {formatFileSize(selectedFileInfo.file_size)}
                </div>
              </div>
            )}
          </div>

          <div className='flex-1 overflow-y-auto p-4'>
            {isFilesLoading ? (
              <div className='flex items-center justify-center py-8'>
                <LoadingSpinner size='md' />
              </div>
            ) : files.length === 0 ? (
              <div className='text-center py-8'>
                <FileText className='w-12 h-12 text-gray-300 mx-auto mb-3' />
                <p className='text-gray-500 mb-3'>还没有上传任何文档</p>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => router.push('/upload')}
                >
                  上传文档
                </Button>
              </div>
            ) : (
              <div className='space-y-2'>
                {files.map((file) => (
                  <button
                    key={file.content_hash}
                    onClick={() => setSelectedFile(file.content_hash)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      selectedFile === file.content_hash
                        ? 'bg-blue-50 border-blue-200'
                        : 'bg-white hover:bg-gray-50'
                    }`}
                  >
                    <div className='flex items-center space-x-2 mb-1'>
                      <span className='text-lg'>
                        {getFileTypeIcon(file.file_type)}
                      </span>
                      <span className='text-sm font-medium truncate' title={file.file_name}>
                        {file.file_name}
                      </span>
                    </div>
                    <div className='text-xs text-gray-500'>
                      {formatFileSize(file.file_size)} • {new Date(file.created_at).toLocaleDateString()}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className='flex-1 flex flex-col'>
          {/* Chat Header */}
          <div className='border-b bg-white px-6 py-4'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center space-x-3'>
                <div className='w-8 h-8 bg-primary rounded-lg flex items-center justify-center'>
                  <Bot className='w-5 h-5 text-primary-foreground' />
                </div>
                <div>
                  <h1 className='font-semibold text-lg'>智能问答助手</h1>
                  {selectedFileInfo && (
                    <p className='text-sm text-gray-500'>正在对话：{selectedFileInfo.file_name}</p>
                  )}
                </div>
              </div>
              {messages.length > 0 && (
                <Button
                  variant='outline'
                  size='sm'
                  onClick={handleClearChat}
                  className='text-destructive hover:text-destructive hover:bg-destructive/10'
                >
                  <Trash2 className='w-4 h-4 mr-1' />
                  清空对话
                </Button>
              )}
            </div>
          </div>

          {/* Messages */}
          <div className='flex-1 overflow-y-auto px-6 py-4 space-y-4'>
            {messages.length === 0 ? (
              <div className='text-center py-12'>
                <MessageCircle className='w-16 h-16 text-gray-300 mx-auto mb-4' />
                <h3 className='text-lg font-medium text-gray-900 mb-2'>
                  开始您的第一次对话
                </h3>
                <p className='text-gray-500 mb-4'>
                  选择一个文档，然后提出您的问题
                </p>
                {!selectedFile && files.length === 0 && (
                  <Button onClick={() => router.push('/upload')}>
                    <Upload className='w-4 h-4 mr-2' />
                    上传文档
                  </Button>
                )}
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-2xl ${
                      message.type === 'user' ? 'order-2' : 'order-1'
                    }`}
                  >
                    <div className='flex items-center space-x-2 mb-2'>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        message.type === 'user'
                          ? 'bg-primary order-2'
                          : 'bg-gray-200 order-1'
                      }`}>
                        {message.type === 'user' ? (
                          <User className='w-4 h-4 text-primary-foreground' />
                        ) : (
                          <Bot className='w-4 h-4 text-gray-600' />
                        )}
                      </div>
                      <span className='text-sm text-gray-500'>
                        {message.type === 'user' ? '您' : 'AI助手'}
                      </span>
                      <span className='text-xs text-gray-400'>
                        {message.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                    <div
                      className={`rounded-lg px-4 py-3 ${
                        message.type === 'user'
                          ? 'bg-primary text-primary-foreground order-2'
                          : 'bg-gray-100 text-gray-900 order-1'
                      }`}
                    >
                      <p className='whitespace-pre-wrap'>{message.content}</p>
                      <div className={`flex items-center justify-end mt-2 space-x-2 ${
                        message.type === 'user' ? 'order-2' : 'order-1'
                      }`}>
                        {copiedMessageId === message.id ? (
                          <Check className='w-4 h-4 text-green-500' />
                        ) : (
                          <button
                            onClick={() => handleCopyMessage(message.id, message.content)}
                            className='text-gray-400 hover:text-gray-600'
                          >
                            <Copy className='w-4 h-4' />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}

            {isSending && (
              <div className='flex justify-start'>
                <div className='bg-gray-100 rounded-lg px-4 py-3'>
                  <LoadingSpinner size='sm' className='mr-2' />
                  <span className='text-gray-500'>AI正在思考...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Error Message */}
          {error && (
            <div className='mx-6 mb-4 bg-destructive/10 border border-destructive/20 text-destructive p-3 rounded-lg flex items-center space-x-2'>
              <AlertCircle className='w-4 h-4' />
              <span className='text-sm'>{error}</span>
              <button
                onClick={() => setError(null)}
                className='ml-auto hover:opacity-70'
              >
                ×
              </button>
            </div>
          )}

          {/* Input Area */}
          <div className='border-t bg-white px-6 py-4'>
            <div className='flex items-end space-x-4'>
              <textarea
                ref={textareaRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={!selectedFile ? '请先选择一个文档' : '输入您的问题...'}
                className='flex-1 min-h-[80px] max-h-[200px] px-4 py-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500'
                disabled={!selectedFile || isSending}
                rows={3}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || !selectedFile || isSending}
                className='px-6 py-3 h-auto'
              >
                {isSending ? (
                  <LoadingSpinner size='sm' />
                ) : (
                  <>
                    <Send className='w-4 h-4' />
                  </>
                )}
              </Button>
            </div>
            <p className='text-xs text-gray-500 mt-2'>
              按 Enter 发送，Shift + Enter 换行
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

// 加载状态组件
function ChatLoading() {
  return (
    <div className='min-h-screen flex items-center justify-center'>
      <LoadingSpinner size='lg' />
    </div>
  );
}

// 主页面组件 - 使用 Suspense 包裹
const ChatPage: React.FC = () => {
  return (
    <Suspense fallback={<ChatLoading />}>
      <ChatContent />
    </Suspense>
  );
};

export default ChatPage;

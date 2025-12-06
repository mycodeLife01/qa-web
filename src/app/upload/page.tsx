'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/ui/loading';
import { formatFileSize, getFileType, getFileTypeIcon } from '@/lib/utils';
import Navbar from '@/components/layout/Navbar';
import {
  Upload,
  FileText,
  X,
  CheckCircle,
  AlertCircle,
  Image,
  File,
  Trash2,
  Download
} from 'lucide-react';

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadTime: string;
  contentHash: string;
}

const UploadPage: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // 支持的文件类型
  const supportedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp'
  ];

  // 最大文件大小 (50MB)
  const maxFileSize = 50 * 1024 * 1024;

  useEffect(() => {
    // 等待认证状态加载完成
    if (isLoading) return;

    if (!isAuthenticated) {
      router.push('/login');
    } else {
      loadUserFiles();
    }
  }, [isAuthenticated, isLoading, router]);

  const loadUserFiles = async () => {
    try {
      const files = await apiClient.getUserFiles();
      setUploadedFiles(files.map((file, index) => ({
        id: `${index}`,
        name: file.file_name,
        size: file.file_size,
        type: file.file_type,
        uploadTime: file.created_at,
        contentHash: file.content_hash
      })));
    } catch (err) {
      console.error('Failed to load user files:', err);
    }
  };

  const validateFile = (file: File): boolean => {
    if (!supportedTypes.includes(file.type)) {
      setError(`不支持的文件类型：${file.type}。支持的格式：PDF, Word, 文本文件和图片`);
      return false;
    }

    if (file.size > maxFileSize) {
      setError(`文件大小超过限制。最大支持 ${formatFileSize(maxFileSize)}`);
      return false;
    }

    return true;
  };

  const handleFileUpload = useCallback(async (file: File) => {
    if (!validateFile(file)) {
      return;
    }

    setIsUploading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await apiClient.uploadFile(file);

      const newFile: UploadedFile = {
        id: Date.now().toString(),
        name: response.file_name,
        size: response.file_size,
        type: getFileType(file.name),
        uploadTime: response.upload_time,
        contentHash: response.content_hash
      };

      setUploadedFiles(prev => [newFile, ...prev]);
      setSuccess(`文件 "${file.name}" 上传成功！`);
    } catch (err: any) {
      setError(err.response?.data?.msg || err.response?.data?.message || '文件上传失败，请稍后重试');
    } finally {
      setIsUploading(false);
    }
  }, []);

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return;

    Array.from(files).forEach(file => {
      handleFileUpload(file);
    });
  }, [handleFileUpload]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  }, [handleFiles]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  }, [handleFiles]);

  const handleDeleteFile = async (contentHash: string, fileName: string) => {
    if (!confirm(`确定要删除文件 "${fileName}" 吗？`)) {
      return;
    }

    try {
      await apiClient.deleteFile(contentHash);
      setUploadedFiles(prev => prev.filter(file => file.contentHash !== contentHash));
      setSuccess(`文件 "${fileName}" 删除成功！`);
    } catch (err: any) {
      setError(err.response?.data?.message || '删除文件失败，请稍后重试');
    }
  };

  const getFileIcon = (fileType: string) => {
    const icon = getFileTypeIcon(fileType);
    switch (icon) {
      case '🖼️': return <Image className='w-8 h-8 text-blue-500' />;
      case '📄': return <FileText className='w-8 h-8 text-green-500' />;
      case '📊': return <File className='w-8 h-8 text-purple-500' />;
      case '📈': return <File className='w-8 h-8 text-orange-500' />;
      default: return <File className='w-8 h-8 text-gray-500' />;
    }
  };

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

      <main className='flex-1 py-8'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          {/* Header */}
          <div className='text-center mb-8'>
            <h1 className='text-3xl font-bold text-gray-900 mb-4'>文档上传</h1>
            <p className='text-lg text-gray-600 max-w-2xl mx-auto'>
              上传您的文档，开始智能问答之旅。支持PDF、Word、文本文件和图片格式。
            </p>
          </div>

          {/* Messages */}
          {error && (
            <div className='mb-6 bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-lg flex items-center space-x-2 max-w-2xl mx-auto'>
              <AlertCircle className='w-5 h-5' />
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className='ml-auto hover:opacity-70'
              >
                <X className='w-4 h-4' />
              </button>
            </div>
          )}

          {success && (
            <div className='mb-6 bg-green-50 border border-green-200 text-green-800 p-4 rounded-lg flex items-center space-x-2 max-w-2xl mx-auto'>
              <CheckCircle className='w-5 h-5' />
              <span>{success}</span>
              <button
                onClick={() => setSuccess(null)}
                className='ml-auto hover:opacity-70'
              >
                <X className='w-4 h-4' />
              </button>
            </div>
          )}

          {/* Upload Area */}
          <Card className='mb-8 max-w-2xl mx-auto'>
            <CardHeader>
              <CardTitle className='flex items-center space-x-2'>
                <Upload className='w-5 h-5' />
                <span>上传文档</span>
              </CardTitle>
              <CardDescription>
                拖拽文件到下方区域，或点击选择文件
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragActive
                    ? 'border-primary bg-primary/10'
                    : 'border-gray-300 hover:border-gray-400'
                } ${isUploading ? 'pointer-events-none opacity-50' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type='file'
                  multiple
                  accept={supportedTypes.join(',')}
                  onChange={handleInputChange}
                  className='absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed'
                  disabled={isUploading}
                />

                {isUploading ? (
                  <div className='space-y-4'>
                    <LoadingSpinner size='lg' />
                    <p className='text-lg font-medium'>上传中...</p>
                  </div>
                ) : (
                  <div className='space-y-4'>
                    <Upload className='w-12 h-12 text-gray-400 mx-auto' />
                    <div>
                      <p className='text-lg font-medium text-gray-900'>
                        点击上传或拖拽文件到此处
                      </p>
                      <p className='text-sm text-gray-500 mt-1'>
                        支持格式：PDF, Word, TXT, 图片 (最大 {formatFileSize(maxFileSize)})
                      </p>
                    </div>
                    <Button variant='outline' disabled={isUploading}>
                      选择文件
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Files List */}
          {uploadedFiles.length > 0 && (
            <div className='max-w-4xl mx-auto'>
              <div className='flex items-center justify-between mb-6'>
                <h2 className='text-2xl font-bold text-gray-900'>已上传文件</h2>
                <div className='text-sm text-gray-500'>
                  共 {uploadedFiles.length} 个文件
                </div>
              </div>

              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                {uploadedFiles.map((file) => (
                  <Card key={file.id} className='hover:shadow-md transition-shadow'>
                    <CardContent className='p-4'>
                      <div className='flex items-start space-x-3'>
                        <div className='flex-shrink-0'>
                          {getFileIcon(file.type)}
                        </div>
                        <div className='flex-1 min-w-0'>
                          <h3 className='text-sm font-medium text-gray-900 truncate' title={file.name}>
                            {file.name}
                          </h3>
                          <p className='text-xs text-gray-500 mb-1'>
                            {formatFileSize(file.size)}
                          </p>
                          <p className='text-xs text-gray-400'>
                            {new Date(file.uploadTime).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <div className='flex items-center justify-between mt-4'>
                        <Button
                          variant='outline'
                          size='sm'
                          onClick={() => router.push(`/chat?file=${file.contentHash}`)}
                        >
                          开始问答
                        </Button>
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={() => handleDeleteFile(file.contentHash, file.name)}
                          className='text-destructive hover:text-destructive hover:bg-destructive/10'
                        >
                          <Trash2 className='w-4 h-4' />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {uploadedFiles.length === 0 && !isUploading && (
            <div className='text-center py-12 max-w-2xl mx-auto'>
              <FileText className='w-16 h-16 text-gray-300 mx-auto mb-4' />
              <h3 className='text-lg font-medium text-gray-900 mb-2'>
                还没有上传任何文件
              </h3>
              <p className='text-gray-500 mb-6'>
                上传您的第一个文档，开始使用智能问答功能
              </p>
              <Button onClick={() => fileInputRef.current?.click()}>
                <Upload className='w-4 h-4 mr-2' />
                上传文档
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default UploadPage;
import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { clearStoredUser } from '@/lib/utils';

// API响应基础接口
export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  error?: string;
}

// 用户相关接口
export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  created_at: string;
  updated_at: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  email: string;
}

// Backend API 标准响应格式
export interface BackendApiResponse<T = any> {
  code: number;
  msg: string;
  data: T;
}

export interface AuthResponse {
  code: number;
  msg: string;
  data: {
    access_token: string;
    token_type: string;
    expires_in: number;
  };
}

// 文件相关接口
export interface FileInfo {
  content_hash: string;
  file_name: string;
  file_size: number;
  file_type: string;
  created_at: string;
}

export interface UploadResponse {
  content_hash: string;
  file_name: string;
  file_size: number;
  upload_time: string;
}

// AI问答接口
export interface AskRequest {
  question: string;
  file_content_hash: string;
}

export interface AskResponse {
  answer: string;
}

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080',
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // 请求拦截器
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // 响应拦截器
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error) => {
        if (error.response?.status === 401) {
          // Token过期或无效，清除本地存储并跳转到登录页
          console.log('Token expired or invalid, logging out...');
          clearStoredUser();

          // 避免在已经在登录页面时重复跳转
          if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // 认证相关API
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await this.client.post('/auth/login', credentials);
    return response.data;
  }

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const response = await this.client.post('/auth/register', userData);
    return response.data;
  }

  async refreshToken(): Promise<AuthResponse> {
    const response = await this.client.get('/auth/refresh_token');
    return response.data;
  }

  async logout(): Promise<void> {
    await this.client.post('/auth/logout');
  }

  // 用户管理API
  async getAllUsers(): Promise<User[]> {
    const response = await this.client.get('/user/all');
    return response.data;
  }

  async findUserByName(name: string): Promise<User[]> {
    const response = await this.client.get(`/user/find?name=${name}`);
    // 后端返回标准格式 {code, msg, data}
    if (response.data && response.data.code === 0 && response.data.data) {
      return response.data.data;
    }
    return response.data;
  }

  // 获取当前登录用户信息
  async getCurrentUser(username: string): Promise<User | null> {
    try {
      const users = await this.findUserByName(username);
      // 找到完全匹配用户名的用户
      const user = users.find(u => u.username === username);
      return user || null;
    } catch (error) {
      console.error('Failed to get current user:', error);
      return null;
    }
  }

  async addUser(userData: Partial<User>): Promise<User> {
    const response = await this.client.post('/user/add', userData);
    return response.data;
  }

  async updateUser(userData: Partial<User>): Promise<User> {
    const response = await this.client.put('/user/update', userData);
    return response.data;
  }

  async deleteUser(id: number): Promise<boolean> {
    const response = await this.client.delete(`/user/remove?id=${id}`);
    return response.data;
  }

  // 文件管理API
  async uploadFile(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('qa_file', file);

    const response = await this.client.post('/file/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    // 后端返回标准格式 {code, msg, data}，需要提取data字段
    if (response.data && response.data.code === 0 && response.data.data) {
      return response.data.data;
    }

    throw new Error(response.data?.msg || '文件上传失败');
  }

  async deleteFile(contentHash: string): Promise<boolean> {
    const response = await this.client.delete(`/file/delete?content_hash=${contentHash}`);

    // 后端返回标准格式 {code, msg, data}，检查是否成功
    if (response.data && response.data.code === 0) {
      return true;
    }

    throw new Error(response.data?.msg || '文件删除失败');
  }

  async getUserFiles(): Promise<FileInfo[]> {
    const response = await this.client.get('/file/list');

    // 后端返回标准格式 {code, msg, data}，需要提取data字段中的文件数组
    if (response.data && response.data.code === 0 && response.data.data) {
      return response.data.data;
    }

    // 如果响应格式不符合预期，返回空数组
    return [];
  }

  // AI问答API
  async askQuestion(request: AskRequest): Promise<AskResponse> {
    const response = await this.client.post('/ai/ask', request);

    // 后端返回标准格式 {code, msg, data}，需要提取data字段
    if (response.data && response.data.code === 0 && response.data.data) {
      return response.data.data;
    }

    throw new Error(response.data?.msg || 'AI问答失败');
  }

  // 健康检查
  async healthCheck(): Promise<any> {
    const response = await this.client.get('/health');
    return response.data;
  }
}

export const apiClient = new ApiClient();
export default apiClient;
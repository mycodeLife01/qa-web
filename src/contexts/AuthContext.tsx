'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { apiClient, User, LoginRequest, RegisterRequest, AuthResponse } from '@/lib/api';
import { getStoredUser, storeUser, clearStoredUser, StoredUser } from '@/lib/utils';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<AuthResponse>;
  register: (userData: RegisterRequest) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user;

  // 初始化时检查用户状态
  useEffect(() => {
    const initAuth = () => {
      // 检查token和用户信息是否都存在
      const storedUser = getStoredUser();
      const storedToken = localStorage.getItem('access_token');

      console.log('AuthContext - 初始化认证状态:', {
        storedUser,
        storedToken: storedToken ? 'exists' : 'missing',
        hasUser: !!storedUser,
        hasToken: !!storedToken
      });

      if (storedUser && storedToken) {
        // 简单检查：如果token和用户信息都存在，认为用户已登录
        // 真正的token验证将在API调用时通过拦截器进行
        console.log('AuthContext - 设置用户为已登录状态');
        setUser(storedUser);
      } else {
        // 如果token或用户信息任一不存在，清除所有存储的数据
        console.log('AuthContext - 清除认证状态，用户未登录');
        clearStoredUser();
        setUser(null);
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (credentials: LoginRequest): Promise<AuthResponse> => {
    try {
      setIsLoading(true);
      console.log('AuthContext - 开始登录:', credentials.username);
      const response = await apiClient.login(credentials);

      // 检查响应是否成功
      if (response.code !== 0) {
        throw new Error(response.msg || '登录失败');
      }

      console.log('AuthContext - 登录成功，存储token');

      // 存储token
      localStorage.setItem('access_token', response.data.access_token);

      // 尝试从后端获取完整的用户信息（包括 role）
      let userInfo: User = {
        id: 0,
        username: credentials.username,
        email: '',
        role: 'user',
        created_at: '',
        updated_at: ''
      };

      try {
        const fullUserInfo = await apiClient.getCurrentUser(credentials.username);
        if (fullUserInfo) {
          userInfo = {
            id: fullUserInfo.id,
            username: fullUserInfo.username,
            email: fullUserInfo.email,
            role: fullUserInfo.role || 'user',
            created_at: fullUserInfo.created_at || '',
            updated_at: fullUserInfo.updated_at || ''
          };
          console.log('AuthContext - 获取到完整用户信息:', userInfo);
        }
      } catch (userInfoError) {
        console.warn('AuthContext - 无法获取完整用户信息，使用基本信息:', userInfoError);
      }

      console.log('AuthContext - 存储用户信息:', userInfo);
      setUser(userInfo);
      storeUser(userInfo);

      console.log('AuthContext - 登录流程完成');
      return response;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: RegisterRequest): Promise<AuthResponse> => {
    try {
      setIsLoading(true);
      const response = await apiClient.register(userData);

      // 检查响应是否成功
      if (response.code !== 0) {
        throw new Error(response.msg || '注册失败');
      }

      // 存储token
      localStorage.setItem('access_token', response.data.access_token);

      // 使用注册信息作为用户基本信息
      const userInfo: User = {
        id: 0,
        username: userData.username,
        email: userData.email,
        role: 'user',
        created_at: '',
        updated_at: ''
      };

      setUser(userInfo);
      storeUser(userInfo);

      return response;
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await apiClient.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // 无论后端logout是否成功，都清除本地状态
      setUser(null);
      clearStoredUser();
    }
  };

  const refreshUser = async (): Promise<void> => {
    try {
      // 这里可以调用获取用户详情的API来刷新用户信息
      // 目前后端没有提供获取当前用户详情的接口，暂时跳过
    } catch (error) {
      console.error('Refresh user error:', error);
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
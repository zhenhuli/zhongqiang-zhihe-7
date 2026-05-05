import axios from 'axios';
import {
  User,
  Category,
  Post,
  PostWithDetails,
  Comment,
  CommentWithDetails,
  ApiResponse,
} from '../types';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const categoriesApi = {
  getAll: () => api.get<ApiResponse<Category[]>>('/categories'),
  getById: (id: string) => api.get<ApiResponse<Category>>(`/categories/${id}`),
};

export const postsApi = {
  getAll: (params?: {
    categoryId?: string;
    sort?: 'latest' | 'hot';
    page?: number;
    pageSize?: number;
  }) => api.get<ApiResponse<PostWithDetails[]>>('/posts', { params }),
  getById: (id: string) => api.get<ApiResponse<PostWithDetails>>(`/posts/${id}`),
  create: (data: { title: string; content: string; images?: string[]; categoryId: string }) =>
    api.post<ApiResponse<Post>>('/posts', data),
};

export const commentsApi = {
  getByPostId: (postId: string) =>
    api.get<ApiResponse<CommentWithDetails[]>>(`/comments/post/${postId}`),
  create: (data: {
    postId: string;
    content: string;
    images?: string[];
    parentId?: string;
    replyToId?: string;
  }) => api.post<ApiResponse<Comment>>('/comments', data),
};

export const likesApi = {
  create: (data: { targetId: string; targetType: 'post' | 'comment' }) =>
    api.post('/likes', data),
  remove: (params: { targetId: string; targetType: 'post' | 'comment' }) =>
    api.delete('/likes', { params }),
};

export const favoritesApi = {
  create: (data: { postId: string }) => api.post('/favorites', data),
  remove: (params: { postId: string }) => api.delete('/favorites', { params }),
};

export const reportsApi = {
  getReasons: () => api.get<ApiResponse<string[]>>('/reports/reasons'),
  create: (data: {
    targetId: string;
    targetType: 'post' | 'comment';
    reason: string;
    description?: string;
  }) => api.post('/reports', data),
};

export const usersApi = {
  getCurrent: () => api.get<ApiResponse<User>>('/users/current'),
  getById: (userId: string) => api.get<ApiResponse<User>>(`/users/${userId}`),
  getPosts: (userId: string, params?: { sort?: 'latest' | 'hot'; page?: number; pageSize?: number }) =>
    api.get<ApiResponse<PostWithDetails[]>>(`/users/${userId}/posts`, { params }),
  getComments: (userId: string, params?: { page?: number; pageSize?: number }) =>
    api.get<ApiResponse<(Comment & { postTitle: string; postId: string })[]>>(
      `/users/${userId}/comments`,
      { params }
    ),
  getFavorites: (userId: string, params?: { page?: number; pageSize?: number }) =>
    api.get<ApiResponse<PostWithDetails[]>>(`/users/${userId}/favorites`, { params }),
};

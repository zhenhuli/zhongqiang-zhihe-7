export interface User {
  id: string;
  username: string;
  avatar: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  postCount: number;
  createdAt: string;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  images: string[];
  authorId: string;
  categoryId: string;
  likesCount: number;
  commentsCount: number;
  favoritesCount: number;
  views: number;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  content: string;
  images: string[];
  authorId: string;
  parentId: string | null;
  replyToId: string | null;
  likesCount: number;
  createdAt: string;
}

export interface PostWithDetails extends Post {
  author: User;
  category: Category;
  isLiked: boolean;
  isFavorited: boolean;
}

export interface CommentWithDetails extends Comment {
  author: User;
  replyTo?: User;
  isLiked: boolean;
  replies?: CommentWithDetails[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

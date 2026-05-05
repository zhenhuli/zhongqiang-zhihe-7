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
  createdAt: Date;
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
  createdAt: Date;
  updatedAt: Date;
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
  createdAt: Date;
}

export interface LikeRecord {
  id: string;
  userId: string;
  targetId: string;
  targetType: 'post' | 'comment';
  createdAt: Date;
}

export interface FavoriteRecord {
  id: string;
  userId: string;
  postId: string;
  createdAt: Date;
}

export interface Report {
  id: string;
  reporterId: string;
  targetId: string;
  targetType: 'post' | 'comment';
  reason: string;
  description: string;
  status: 'pending' | 'resolved' | 'rejected';
  createdAt: Date;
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

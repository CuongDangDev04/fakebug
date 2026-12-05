'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { House } from 'lucide-react';
import { useUserStore } from '@/stores/userStore';
import { postService } from '@/services/postService';
import { friendshipService } from '@/services/friendshipService';
import PostItem from '@/components/posts/PostItem';
import CommentBox from '@/components/comments/CommentBox';
import PostSkeleton from '../skeleton/PostSkeleton';
import type { PostResponse } from '@/types/post';
import type { FriendshipStatus } from '@/types/friendship';

interface PostDetailProps {
  postId: number;
}

export default function PostDetail({ postId }: PostDetailProps) {
  const [post, setPost] = useState<PostResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [friendshipStatus, setFriendshipStatus] = useState<FriendshipStatus | null>(null);

  const currentUser = useUserStore(state => state.user);
  const currentUserId = currentUser?.id;
  const isAdmin = currentUser?.role === 'admin';
  const router = useRouter();

  // Fetch bài viết
useEffect(() => {
  const fetchPost = async () => {
    try {
      const res = await postService.getPostById(postId);
      setPost(res?.data);

      if (currentUserId && currentUserId !== res?.data.user.id) {
        const response = await friendshipService.checkFriendshipStatus(res?.data.user.id);
        if (response?.data) setFriendshipStatus(response.data); // chỉ lấy .data
      }
    } catch (error) {
      console.error('Lỗi tải bài viết:', error);
    } finally {
      setLoading(false);
    }
  };

  fetchPost();
}, [postId, currentUserId]);

// Kiểm tra quyền
const canAccess = () => {
  if (!post) return false;
  if (isAdmin) return true;
  if (currentUserId === post.user.id) return true;

  if (post.privacy === 'public') return true;
  if (post.privacy === 'friends') {
    return friendshipStatus?.status === 'friend';  
  }
  if (post.privacy === 'private') return false;

  if (friendshipStatus?.status === 'blocked_me' || friendshipStatus?.status === 'blocked_by_me') {
    return false;
  }

  return false;
};


  if (loading) return <PostSkeleton />;

  if (!post || !canAccess()) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <Image
          src="/lg.png"
          alt="Website Logo"
          width={100}
          height={100}
          className="mb-6 drop-shadow-md"
          priority
        />
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-dark-text-primary">
          Bạn không có quyền xem bài viết này
        </h2>
        <p className="mt-2 text-gray-500 dark:text-dark-text-secondary max-w-md">
          Có thể bài viết là riêng tư, bạn không phải bạn bè hoặc bị chặn bởi chủ bài viết.
        </p>
        <div className="mt-6 flex gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg bg-primary-500 px-5 py-2 text-white font-medium shadow hover:bg-primary-600 dark:bg-dark-button-primary dark:hover:bg-dark-button-hover transition-colors duration-200"
          >
            <House size={18} /> Trang chủ
          </Link>
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-5 py-2 text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors duration-200"
          >
            ← Quay lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[680px] space-y-4 px-3 py-5 sm:px-4 md:py-8">
      <PostItem
        post={post}
        onDeleted={() => router.push('/')}
      />
      {currentUserId && (
        <CommentBox
          postId={post.id}
          postOwnerId={post.user.id}
          fullNamePostOwner={`${post.user.first_name} ${post.user.last_name}`}
        />
      )}
    </div>
  );
}

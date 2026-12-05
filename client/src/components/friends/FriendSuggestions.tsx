'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { UserPlus, UsersRound } from 'lucide-react';
import FriendSuggestionSkeleton from '../skeleton/FriendSuggestionSkeleton';
import { useFriendStore } from '@/stores/friendStore';
import { useFriendship } from '@/hooks/useFriendship';
import { toast } from 'sonner';

export default function FriendSuggestions() {
  const suggestions = useFriendStore(state => state.suggestions);
  const loading = useFriendStore(state => state.loading);
  const loadSuggestions = useFriendStore(state => state.loadSuggestions);
  const hasLoaded = useFriendStore(state => state.hasLoadedSuggestions);
  const { sendFriendRequest } = useFriendship();

  useEffect(() => {
    if (!hasLoaded) {
      loadSuggestions();
    }
  }, [loadSuggestions, hasLoaded]);

  const handleSendRequest = async (targetId: number) => {
    const suggestion = suggestions.find(item => item.id === targetId);
    if (suggestion && await sendFriendRequest(targetId)) {
      await loadSuggestions();
      toast.success(`Đã gửi lời mời kết bạn tới ${suggestion.firstName} ${suggestion.lastName}`);
    }
  };

  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-dark-text-primary sm:text-3xl">
          Gợi ý kết bạn
          {!loading && <span className="ml-2 text-lg font-semibold text-gray-500 dark:text-dark-text-secondary">({suggestions.length})</span>}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-dark-text-secondary">
          Khám phá những người bạn có thể biết.
        </p>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <FriendSuggestionSkeleton key={index} />
          ))}
        </div>
      ) : suggestions.length === 0 ? (
        <div className="app-card flex flex-col items-center px-5 py-12 text-center">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300">
            <UsersRound className="h-7 w-7" />
          </span>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary">
            Chưa có gợi ý mới
          </h2>
          <p className="mt-1 max-w-sm text-sm text-gray-500 dark:text-dark-text-secondary">
            Hiện chưa tìm thấy người phù hợp để gợi ý cho bạn.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {suggestions.map((suggestion) => (
            <article
              key={suggestion.id}
              className="app-card flex min-w-0 flex-col gap-4 p-4 transition-shadow hover:shadow-md sm:p-5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <Link
                  href={`/trang-ca-nhan/${suggestion.id}`}
                  className="shrink-0 rounded-full"
                  aria-label={`Xem trang cá nhân của ${suggestion.firstName} ${suggestion.lastName}`}
                >
                  <Image
                    src={suggestion.avatar || '/default-avatar.png'}
                    alt=""
                    width={64}
                    height={64}
                    className="h-16 w-16 rounded-full object-cover"
                  />
                </Link>
                <div className="min-w-0">
                  <Link
                    href={`/trang-ca-nhan/${suggestion.id}`}
                    className="block truncate font-semibold text-gray-900 hover:underline dark:text-dark-text-primary"
                  >
                    {suggestion.firstName} {suggestion.lastName}
                  </Link>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500 dark:text-dark-text-secondary">
                    <UsersRound className="h-4 w-4 shrink-0" />
                    {suggestion.mutualFriendsCount} bạn chung
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSendRequest(suggestion.id)}
                className="ui-btn ui-btn-primary w-full"
              >
                <UserPlus className="h-4 w-4" />
                <span>Thêm bạn bè</span>
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { userService } from '@/services/userService';
import { friendshipService } from '@/services/friendshipService';
import { useFriendship } from '@/hooks/useFriendship';
import { UserPlus, UserMinus, Clock, UserRound, ArrowLeft } from 'lucide-react';
import { useUserStore } from '@/stores/userStore';
import { FriendshipStatuss } from '@/types/friendship';

interface User {
  id: number;
  first_name: string;
  last_name: string;
  avatar_url?: string;
}

export default function SearchResults() {
  const searchParams = useSearchParams();
  const q = searchParams.get('q') || '';
  const [results, setResults] = useState<User[]>([]);
  const [friendshipMap, setFriendshipMap] = useState<Record<number, { status: FriendshipStatuss; mutualCount: number }>>({});
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const currentUser = useUserStore(state => state.user);
  const router = useRouter();

  const { sendFriendRequest, cancelFriendRequest, unfriend } = useFriendship();

  const fetchStatuses = async (users: User[]) => {
    try {
      const ids = users.map(user => user.id);
      const res = await friendshipService.getFriendshipStatusBatch(ids);
      if (res?.data) {
        const map: Record<number, { status: FriendshipStatuss; mutualCount: number }> = {};
        res.data.forEach((item: any) => {
          const status = item.status || item.friendshipStatus || item.friendship_status || 'NOT_FRIEND';
          map[item.id] = {
            status,
            mutualCount: item.mutualCount ?? 0,
          };
        });
        setFriendshipMap(map);
      }
    } catch (error) {
      console.error('Lỗi khi lấy trạng thái bạn bè:', error);
    }
  };

  const refresh = async () => {
    setLoading(true);
    try {
      const res = await userService.searchUsers(q, page, 3);
      const users = res.data || [];
      setResults(users);
      setTotalPages(res.pagination.totalPages);
      await fetchStatuses(users);
    } catch (error) {
      console.error('Lỗi khi tìm kiếm người dùng:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, [q, page]);

  const handleSendRequest = async (userId: number) => {
    const success = await sendFriendRequest(userId);
    if (success) await refresh();
  };

  const handleCancelRequest = async (userId: number) => {
    const success = await cancelFriendRequest(userId);
    if (success) await refresh();
  };

  const handleUnfriend = async (userId: number) => {
    const success = await unfriend(userId);
    if (success) await refresh();
  };

  const renderActionButton = (user: User) => {
    const data = friendshipMap[user.id];
    if (!data || currentUser?.id === user.id) return null;

    switch (data.status) {
      case 'FRIEND':
        return (
          <button
            type="button"
            onClick={() => handleUnfriend(user.id)}
            className="ui-btn ui-btn-secondary w-full sm:w-auto"
          >
            <UserMinus className="h-4 w-4" />
            <span>Hủy kết bạn</span>
          </button>
        );
      case 'PENDING_SENT':
        return (
          <button
            type="button"
            onClick={() => handleCancelRequest(user.id)}
            className="ui-btn ui-btn-secondary w-full sm:w-auto"
          >
            <Clock className="h-4 w-4" />
            <span>Hủy lời mời</span>
          </button>
        );
      case 'PENDING_RECEIVED':
        return (
          <button
            type="button"
            disabled
            className="ui-btn ui-btn-secondary w-full cursor-not-allowed sm:w-auto"
          >
            <Clock className="h-4 w-4" />
            <span>Đã nhận lời mời</span>
          </button>
        );
      case 'NOT_FRIEND':
      default:
        return (
          <button
            type="button"
            onClick={() => handleSendRequest(user.id)}
            className="ui-btn ui-btn-primary w-full sm:w-auto"
          >
            <UserPlus className="h-4 w-4" />
            <span>Thêm bạn bè</span>
          </button>
        );
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 px-3 py-5 sm:px-5 md:py-8">
      <header className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Quay lại"
          className="ui-icon-btn shrink-0"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-dark-text-primary sm:text-3xl">
            Kết quả tìm kiếm
          </h1>
          <p className="mt-1 truncate text-sm text-gray-500 dark:text-dark-text-secondary">
            Từ khóa: <span className="font-semibold text-blue-600 dark:text-blue-400">{q}</span>
          </p>
        </div>
      </header>

      {loading ? (
        <div className="app-card p-6 text-center text-sm text-gray-500 dark:text-dark-text-secondary">
          Đang tìm kiếm...
        </div>
      ) : results.length === 0 ? (
        <div className="app-card flex flex-col items-center px-5 py-12 text-center">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300">
            <UserRound className="h-7 w-7" />
          </span>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary">
            Không tìm thấy người dùng
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-dark-text-secondary">
            Thử tìm bằng tên khác.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-3">
            {results.map(user => {
              const mutualCount = friendshipMap[user.id]?.mutualCount ?? 0;

              return (
                <article
                  key={user.id}
                  className="app-card flex min-w-0 flex-col gap-4 p-4 transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <Link
                    href={`/trang-ca-nhan/${user.id}`}
                    className="flex min-w-0 items-center gap-3"
                  >
                    <Image
                      src={user.avatar_url || '/default-avatar.png'}
                      alt=""
                      width={64}
                      height={64}
                      className="h-16 w-16 shrink-0 rounded-full object-cover"
                    />
                    <div className="min-w-0">
                      <h2 className="truncate font-semibold text-gray-900 hover:underline dark:text-dark-text-primary">
                        {user.first_name} {user.last_name}
                      </h2>
                      {mutualCount > 0 && user.id !== currentUser?.id && (
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500 dark:text-dark-text-secondary">
                          <UserRound className="h-4 w-4 shrink-0" />
                          {mutualCount} bạn chung
                        </p>
                      )}
                    </div>
                  </Link>
                  <div className="w-full shrink-0 sm:w-auto">
                    {renderActionButton(user)}
                  </div>
                </article>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setPage(currentPage => Math.max(1, currentPage - 1))}
                disabled={page === 1}
                className="ui-btn ui-btn-secondary"
              >
                Trước
              </button>
              <span className="text-sm font-semibold text-gray-700 dark:text-dark-text-secondary">
                Trang {page} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage(currentPage => Math.min(totalPages, currentPage + 1))}
                disabled={page === totalPages}
                className="ui-btn ui-btn-secondary"
              >
                Sau
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

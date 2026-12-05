'use client';

import { useState, useEffect } from 'react';
import { UserRoundX, X } from 'lucide-react';
import BlockedUserSkeleton from '../skeleton/BlockedUserSkeleton';
import { ConfirmDelete } from '../common/ui/ConfirmDelete';
import { toast } from 'sonner';
import { useFriendStore } from '@/stores/friendStore';
import { friendshipService } from '@/services/friendshipService';

export default function BlockedUserList() {
  const blockedUsers = useFriendStore(state => state.blockedUsers);
  const loading = useFriendStore(state => state.loading);
  const loadBlockedUsers = useFriendStore(state => state.loadBlockedUsers);
  const setBlockedUsers = useFriendStore(state => state.setBlockedUsers);
  const hasLoaded = useFriendStore(state => state.hasLoadedBlockedUsers);
  const [unblockingId, setUnblockingId] = useState<number | null>(null);

  const blockedByMe = blockedUsers.filter(
    user => user.friendshipStatus === 'blocked_by_me'
  );

  useEffect(() => {
    if (!hasLoaded) {
      loadBlockedUsers();
    }
  }, [loadBlockedUsers, hasLoaded]);

  const handleUnblock = async (userId: number) => {
    setUnblockingId(userId);
    try {
      await friendshipService.unblockUser(userId);
      useFriendStore.getState().resetHasLoadedBlockedUsers();
      useFriendStore.getState().resetHasLoadedFriends();
      useFriendStore.getState().resetHasLoadedSuggestions();
      setBlockedUsers(useFriendStore.getState().blockedUsers.filter(user => user.id !== userId));
      return true;
    } catch (error) {
      console.error('Lỗi khi bỏ chặn:', error);
      toast.error('Không thể bỏ chặn người dùng. Vui lòng thử lại.');
      return false;
    } finally {
      setUnblockingId(null);
    }
  };

  const confirmUnblockUser = (userId: number, firstName: string, lastName: string) => {
    ConfirmDelete({
      title: 'Xác nhận bỏ chặn',
      description: `Bạn có chắc chắn muốn bỏ chặn ${firstName} ${lastName}?`,
      confirmText: 'Bỏ chặn',
      cancelText: 'Huỷ',
      onConfirm: async () => {
        if (await handleUnblock(userId)) {
          toast.success(`Đã bỏ chặn ${firstName} ${lastName}`);
        }
      }
    });
  };

  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-dark-text-primary sm:text-3xl">
          Danh sách đã chặn
          {!loading && <span className="ml-2 text-lg font-semibold text-gray-500 dark:text-dark-text-secondary">({blockedByMe.length})</span>}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-dark-text-secondary">
          Quản lý những người bạn đã chặn.
        </p>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <BlockedUserSkeleton key={index} />
          ))}
        </div>
      ) : blockedByMe.length === 0 ? (
        <div className="app-card flex flex-col items-center px-5 py-12 text-center">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-600 dark:bg-dark-hover dark:text-dark-text-secondary">
            <UserRoundX className="h-7 w-7" />
          </span>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary">
            Danh sách đang trống
          </h2>
          <p className="mt-1 max-w-sm text-sm text-gray-500 dark:text-dark-text-secondary">
            Những người bạn chặn sẽ xuất hiện ở đây.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {blockedByMe.map(user => (
            <article
              key={user.id}
              className="app-card flex min-w-0 items-center justify-between gap-3 p-4 transition-shadow hover:shadow-md sm:p-5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={user.avatar || '/default-avatar.png'}
                  alt=""
                  className="h-14 w-14 shrink-0 rounded-full bg-gray-100 object-cover dark:bg-gray-700"
                />
                <div className="min-w-0">
                  <h2 className="truncate font-semibold text-gray-900 dark:text-dark-text-primary">
                    {user.firstName} {user.lastName}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500 dark:text-dark-text-secondary">
                    Đã chặn
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => confirmUnblockUser(user.id, user.firstName, user.lastName)}
                className="ui-btn ui-btn-danger shrink-0 px-3 text-xs sm:text-sm"
                disabled={unblockingId === user.id}
              >
                <X className="h-4 w-4" />
                <span>{unblockingId === user.id ? 'Đang bỏ chặn...' : 'Bỏ chặn'}</span>
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

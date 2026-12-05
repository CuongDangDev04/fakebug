'use client';

import Link from 'next/link';
import Image from 'next/image';
import { MessageCircleMore, UserMinus, UsersRound } from 'lucide-react';
import FriendSkeletonCard from '../skeleton/FriendSkeletonCard';
import { useFriendship } from '@/hooks/useFriendship';
import { ConfirmDelete } from '../common/ui/ConfirmDelete';
import { toast } from 'sonner';
import { useFriendStore } from '@/stores/friendStore';
import { useEffect, useRef } from 'react';
import { Friend } from '@/types/friendStoreType';
import { useSearchParams } from 'next/navigation';

export default function FriendsList() {
  const { unfriend } = useFriendship();
  const searchParams = useSearchParams();
  const fromNotification = searchParams.get('fromNotification');
  const handledNotificationRef = useRef(false);
  const friends = useFriendStore(state => state.friends);
  const loading = useFriendStore(state => state.loading);
  const loadFriends = useFriendStore(state => state.loadFriends);
  const hasLoaded = useFriendStore(state => state.hasLoadedFriends);

  useEffect(() => {
    const store = useFriendStore.getState();

    if (fromNotification && !handledNotificationRef.current) {
      handledNotificationRef.current = true;
      store.resetHasLoadedFriends();
      loadFriends();
      return;
    }

    if (!hasLoaded) {
      loadFriends();
    }
  }, [fromNotification, hasLoaded, loadFriends]);

  const confirmUnfriend = (friend: Friend) => {
    ConfirmDelete({
      title: 'Xác nhận huỷ kết bạn',
      description: `Bạn có chắc chắn muốn huỷ kết bạn với ${friend.firstName} ${friend.lastName}?`,
      confirmText: 'Huỷ kết bạn',
      cancelText: 'Huỷ',
      onConfirm: async () => {
        const success = await unfriend(friend.id);
        if (success) {
          await loadFriends();
          toast.success(`Huỷ kết bạn với ${friend.firstName} ${friend.lastName} thành công`);
        }
      }
    });
  };

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-dark-text-primary sm:text-3xl">
            Tất cả bạn bè
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-dark-text-secondary">
            {friends.length} người bạn
          </p>
        </div>
        <Link href="/ban-be/goi-y" className="ui-btn ui-btn-primary">
          <UsersRound className="h-4 w-4" />
          Tìm bạn bè
        </Link>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <FriendSkeletonCard key={index} />
          ))}
        </div>
      ) : friends.length ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {friends.map((friend) => (
            <article
              key={friend.id}
              className="app-card flex min-w-0 flex-col gap-4 p-4 transition-shadow hover:shadow-md sm:p-5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <Link
                  href={`/trang-ca-nhan/${friend.id}`}
                  className="shrink-0 rounded-full focus-visible:outline-offset-4"
                  aria-label={`Xem trang cá nhân của ${friend.firstName} ${friend.lastName}`}
                >
                  <Image
                    src={friend.avatar || '/default-avatar.png'}
                    alt=""
                    width={64}
                    height={64}
                    className="h-16 w-16 rounded-full object-cover"
                  />
                </Link>
                <div className="min-w-0">
                  <Link
                    href={`/trang-ca-nhan/${friend.id}`}
                    className="block truncate font-semibold text-gray-900 hover:underline dark:text-dark-text-primary"
                  >
                    {friend.firstName} {friend.lastName}
                  </Link>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500 dark:text-dark-text-secondary">
                    <UsersRound className="h-4 w-4 shrink-0" />
                    {friend.mutualFriendsCount ?? 0} bạn chung
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Link
                  href={`/tin-nhan/${friend.id}`}
                  className="ui-btn ui-btn-secondary min-w-0 px-2 text-xs sm:px-3 sm:text-sm"
                >
                  <MessageCircleMore className="h-4 w-4 shrink-0" />
                  <span className="truncate">Nhắn tin</span>
                </Link>
                <button
                  type="button"
                  onClick={() => confirmUnfriend(friend)}
                  className="ui-btn ui-btn-secondary min-w-0 px-2 text-xs sm:px-3 sm:text-sm"
                >
                  <UserMinus className="h-4 w-4 shrink-0" />
                  <span className="truncate">Huỷ kết bạn</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="app-card flex flex-col items-center px-5 py-12 text-center">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300">
            <UsersRound className="h-7 w-7" />
          </span>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary">
            Chưa có bạn bè
          </h2>
          <p className="mt-1 max-w-sm text-sm text-gray-500 dark:text-dark-text-secondary">
            Khám phá những người bạn có thể biết và bắt đầu kết nối.
          </p>
          <Link href="/ban-be/goi-y" className="ui-btn ui-btn-primary mt-5">
            <UsersRound className="h-4 w-4" />
            Tìm bạn bè
          </Link>
        </div>
      )}
    </section>
  );
}

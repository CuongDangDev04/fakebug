'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Clock, UserCheck, X } from 'lucide-react';
import { useFriendship } from '@/hooks/useFriendship';
import SentRequestSkeleton from '../skeleton/SentRequestSkeleton';
import { ConfirmDelete } from '../common/ui/ConfirmDelete';
import { toast } from 'sonner';
import { useFriendStore } from '@/stores/friendStore';

export default function SentRequests() {
  const sentRequests = useFriendStore(state => state.sentRequests);
  const loading = useFriendStore(state => state.loading);
  const loadSentRequests = useFriendStore(state => state.loadSentRequests);
  const hasLoaded = useFriendStore(state => state.hasLoadedSentRequests);
  const { cancelFriendRequest } = useFriendship();

  useEffect(() => {
    if (!hasLoaded) {
      loadSentRequests();
    }
  }, [loadSentRequests, hasLoaded]);

  const confirmCancelRequest = (request: (typeof sentRequests)[number]) => {
    const recipient = request.to;
    if (!recipient) {
      console.error('Không tìm thấy người nhận của lời mời kết bạn:', request.id);
      return;
    }

    ConfirmDelete({
      title: 'Xác nhận hủy lời mời kết bạn',
      description: `Bạn có chắc chắn muốn hủy lời mời kết bạn với ${recipient.firstName} ${recipient.lastName}?`,
      confirmText: 'Hủy yêu cầu',
      cancelText: 'Huỷ',
      onConfirm: async () => {
        const success = await cancelFriendRequest(recipient.id);
        if (success) {
          await loadSentRequests();
          toast.success('Huỷ lời mời kết bạn thành công');
        }
      }
    });
  };

  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-dark-text-primary sm:text-3xl">
          Lời mời đã gửi
          {!loading && <span className="ml-2 text-lg font-semibold text-gray-500 dark:text-dark-text-secondary">({sentRequests.length})</span>}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-dark-text-secondary">
          Theo dõi các lời mời kết bạn bạn đã gửi.
        </p>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <SentRequestSkeleton key={index} />
          ))}
        </div>
      ) : sentRequests.length === 0 ? (
        <div className="app-card flex flex-col items-center px-5 py-12 text-center">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300">
            <UserCheck className="h-7 w-7" />
          </span>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary">
            Chưa có lời mời nào được gửi
          </h2>
          <p className="mt-1 max-w-sm text-sm text-gray-500 dark:text-dark-text-secondary">
            Lời mời kết bạn bạn gửi sẽ được hiển thị tại đây.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {sentRequests.map((request) => {
            const recipient = request.to;
            if (!recipient) {
              return (
                <article key={request.id} className="app-card p-5 text-sm text-gray-500 dark:text-dark-text-secondary">
                  Không thể hiển thị người nhận của lời mời này.
                </article>
              );
            }

            return (
              <article
                key={request.id}
                className="app-card flex min-w-0 flex-col gap-4 p-4 transition-shadow hover:shadow-md sm:p-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Link
                    href={`/trang-ca-nhan/${recipient.id}`}
                    className="shrink-0 rounded-full"
                    aria-label={`Xem trang cá nhân của ${recipient.firstName} ${recipient.lastName}`}
                  >
                    <Image
                      src={recipient.avatar || '/default-avatar.png'}
                      alt=""
                      width={64}
                      height={64}
                      className="h-16 w-16 rounded-full object-cover"
                    />
                  </Link>
                  <div className="min-w-0">
                    <Link
                      href={`/trang-ca-nhan/${recipient.id}`}
                      className="block truncate font-semibold text-gray-900 hover:underline dark:text-dark-text-primary"
                    >
                      {recipient.firstName} {recipient.lastName}
                    </Link>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500 dark:text-dark-text-secondary">
                      <Clock className="h-4 w-4 shrink-0" />
                      Đang chờ phản hồi
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => confirmCancelRequest(request)}
                  className="ui-btn ui-btn-secondary w-full min-w-0"
                >
                  <X className="h-4 w-4 shrink-0" />
                  <span className="truncate">Hủy lời mời</span>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

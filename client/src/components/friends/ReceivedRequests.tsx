'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Check, UserRound, UsersRound, X } from 'lucide-react';
import { useFriendship } from '@/hooks/useFriendship';
import ReceivedRequestSkeleton from '../skeleton/ReceivedRequestSkeleton';
import { ConfirmDelete } from '../common/ui/ConfirmDelete';
import { toast } from 'sonner';
import { useFriendStore } from '@/stores/friendStore';

export default function ReceivedRequests() {
  const receivedRequests = useFriendStore(state => state.receivedRequests);
  const loading = useFriendStore(state => state.loading);
  const loadReceivedRequests = useFriendStore(state => state.loadReceivedRequests);
  const hasLoaded = useFriendStore(state => state.hasLoadedReceivedRequests);
  const { respondToFriendRequest } = useFriendship();

  useEffect(() => {
    if (!hasLoaded) {
      loadReceivedRequests();
    }
  }, [loadReceivedRequests, hasLoaded]);

  const handleRespond = async (requestId: number, accept: boolean) => {
    const request = receivedRequests.find(item => item.id === requestId);
    if (!request) {
      console.error("Không tìm thấy lời mời với ID:", requestId);
      return;
    }
    if (await respondToFriendRequest(requestId, accept, request.from)) {
      await loadReceivedRequests();
      if (accept) {
        toast.success(`Đã xác nhận lời mời kết bạn của ${request.from?.firstName} ${request.from?.lastName}`);
      } else {
        toast.success(`Đã từ chối lời mời kết bạn của ${request.from?.firstName} ${request.from?.lastName}`);
      }
    }
  };

  const confirmRejectRequest = (request: (typeof receivedRequests)[number]) => {
    ConfirmDelete({
      title: 'Xác nhận từ chối lời mời kết bạn',
      description: `Bạn có chắc chắn muốn từ chối lời mời kết bạn từ ${request.from?.firstName} ${request.from?.lastName}?`,
      confirmText: 'Từ chối',
      cancelText: 'Huỷ',
      onConfirm: async () => {
        await handleRespond(request.id, false);
      }
    });
  };

  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-dark-text-primary sm:text-3xl">
          Lời mời đã nhận
          {!loading && <span className="ml-2 text-lg font-semibold text-gray-500 dark:text-dark-text-secondary">({receivedRequests.length})</span>}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-dark-text-secondary">
          Xem lại và phản hồi những lời mời kết bạn đang chờ bạn.
        </p>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <ReceivedRequestSkeleton key={index} />
          ))}
        </div>
      ) : receivedRequests.length === 0 ? (
        <div className="app-card flex flex-col items-center px-5 py-12 text-center">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300">
            <UserRound className="h-7 w-7" />
          </span>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary">
            Bạn đã xem hết lời mời
          </h2>
          <p className="mt-1 max-w-sm text-sm text-gray-500 dark:text-dark-text-secondary">
            Khi có lời mời kết bạn mới, chúng sẽ xuất hiện ở đây.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {receivedRequests.map((request) => (
            <article
              key={request.id}
              className="app-card flex min-w-0 flex-col gap-4 p-4 transition-shadow hover:shadow-md sm:p-5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <Link
                  href={`/trang-ca-nhan/${request.from?.id}`}
                  className="shrink-0 rounded-full"
                  aria-label={`Xem trang cá nhân của ${request.from?.firstName} ${request.from?.lastName}`}
                >
                  <Image
                    src={request.from?.avatar || '/default-avatar.png'}
                    alt=""
                    width={64}
                    height={64}
                    className="h-16 w-16 rounded-full object-cover"
                  />
                </Link>
                <div className="min-w-0">
                  <Link
                    href={`/trang-ca-nhan/${request.from?.id}`}
                    className="block truncate font-semibold text-gray-900 hover:underline dark:text-dark-text-primary"
                  >
                    {request.from?.firstName} {request.from?.lastName}
                  </Link>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500 dark:text-dark-text-secondary">
                    <UsersRound className="h-4 w-4 shrink-0" />
                    {request.mutualFriends} bạn chung
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleRespond(request.id, true)}
                  className="ui-btn ui-btn-primary min-w-0 px-2 text-xs sm:px-3 sm:text-sm"
                >
                  <Check className="h-4 w-4 shrink-0" />
                  <span className="truncate">Xác nhận</span>
                </button>
                <button
                  type="button"
                  onClick={() => confirmRejectRequest(request)}
                  className="ui-btn ui-btn-secondary min-w-0 px-2 text-xs sm:px-3 sm:text-sm"
                >
                  <X className="h-4 w-4 shrink-0" />
                  <span className="truncate">Xóa</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

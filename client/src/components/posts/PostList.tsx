'use client';

import { useState } from 'react';
import type { FeedType } from '@/types/post';
import PostFeed from './PostFeed';
import { useUserStore } from '@/stores/userStore';
import Modal from './ModalCreat';
import CreatePost from './CreatePost';
import {
  Bell,
  Home,
  ImagePlus,
  MessageCircle,
  UserRound,
  UsersRound,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const feedLinks = [
  { href: '/', label: 'Bảng tin', icon: Home },
  { href: '/trang-ca-nhan', label: 'Trang cá nhân', icon: UserRound },
  { href: '/ban-be/tat-ca', label: 'Bạn bè', icon: UsersRound },
  { href: '/tin-nhan', label: 'Tin nhắn', icon: MessageCircle },
  { href: '/thong-bao', label: 'Thông báo', icon: Bell },
];

export default function PostList() {
  const [feedType, setFeedType] = useState<FeedType>('feed');
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const user = useUserStore((state) => state.user);
  const pathname = usePathname();

  return (
    <div className="mx-auto grid w-full max-w-[1500px] grid-cols-1 items-start gap-5 px-3 py-5 sm:px-5 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-6 xl:grid-cols-[240px_minmax(480px,1fr)_280px] xl:gap-7">
      <aside className="sticky top-0 hidden max-h-[calc(100dvh-72px)] overflow-y-auto pb-5 lg:block">
        <Link
          href="/trang-ca-nhan"
          className="mb-3 flex items-center gap-3 rounded-xl p-3 transition hover:bg-white/70 dark:hover:bg-dark-hover"
        >
          <img
            src={user?.avatar_url || '/default-avatar.png'}
            alt=""
            className="h-10 w-10 rounded-full object-cover"
          />
          <span className="truncate text-sm font-semibold text-gray-900 dark:text-white">
            {user ? `${user.first_name} ${user.last_name}` : 'Trang cá nhân'}
          </span>
        </Link>
        <nav aria-label="Điều hướng bảng tin" className="space-y-1">
          {feedLinks.map(({ href, label, icon: Icon }) => {
            const active =
              pathname === href ||
              (href === '/ban-be/tat-ca' && pathname.startsWith('/ban-be')) ||
              (href === '/tin-nhan' && pathname.startsWith('/tin-nhan'));

            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-white text-blue-700 shadow-sm dark:bg-dark-card dark:text-blue-300'
                    : 'text-gray-700 hover:bg-white/70 dark:text-gray-300 dark:hover:bg-dark-hover'
                }`}
              >
                <Icon className={active ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500'} size={21} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-5 border-t border-gray-300/70 pt-4 dark:border-dark-border">
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Khám phá
          </p>
          <Link
            href="/ban-be/goi-y"
            className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-medium text-gray-700 transition hover:bg-white/70 dark:text-gray-300 dark:hover:bg-dark-hover"
          >
            <UsersRound size={20} className="text-gray-500" />
            Gợi ý kết bạn
          </Link>
        </div>
      </aside>

      <section aria-labelledby="feed-heading" className="mx-auto w-full min-w-0 max-w-[680px] space-y-4">
        <header className="mb-5">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-blue-600 dark:text-blue-400">FakeBug</p>
          <h1 id="feed-heading" className="mt-1 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Bảng tin</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Chia sẻ khoảnh khắc, kết nối mỗi ngày.</p>
        </header>

        <button
          type="button"
          onClick={() => setIsCreatePostOpen(true)}
          className="app-card flex w-full items-center gap-3 p-4 text-left transition hover:shadow-md sm:p-5"
        >
          <img
            src={user?.avatar_url || '/default-avatar.png'}
            alt=""
            className="h-11 w-11 shrink-0 rounded-full object-cover"
          />
          <span className="flex min-h-11 flex-1 items-center rounded-full bg-gray-100 px-4 text-sm text-gray-500 transition-colors hover:bg-gray-200 dark:bg-dark-hover dark:text-gray-300 dark:hover:bg-dark-active">
            Bạn đang nghĩ gì thế?
          </span>
          <ImagePlus className="hidden h-5 w-5 shrink-0 text-emerald-600 sm:block" />
        </button>

        <div className="app-scrollbar flex gap-1 overflow-x-auto rounded-2xl border border-gray-200 bg-white p-1.5 shadow-sm dark:border-dark-border dark:bg-dark-card">
          {(['feed', 'public', 'friends', 'private'] as FeedType[]).map((type) => (
            <button
              key={type}
              onClick={() => setFeedType(type)}
              className={`min-h-10 shrink-0 rounded-xl px-3 text-sm font-semibold transition-colors sm:flex-1 sm:px-4 ${
                feedType === type
                  ? 'bg-blue-600 text-white shadow-sm dark:bg-blue-500'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800 dark:text-gray-300 dark:hover:bg-dark-hover dark:hover:text-white'
              }`}
            >
              {type === 'feed'
                ? 'Dành cho bạn'
                : type === 'public'
                ? 'Công khai'
                : type === 'friends'
                ? 'Bạn bè'
                : 'Cá nhân'}
            </button>
          ))}
        </div>
        <PostFeed key={feedType} feedType={feedType} />
      </section>

      <aside className="sticky top-0 hidden max-h-[calc(100dvh-72px)] space-y-4 overflow-y-auto pb-5 xl:block">
        <section className="app-card p-5">
          <h2 className="text-sm font-bold text-gray-900 dark:text-white">Mở rộng kết nối</h2>
          <p className="mt-1 text-sm leading-5 text-gray-500 dark:text-gray-400">
            Khám phá bạn bè mới và trò chuyện cùng cộng đồng.
          </p>
          <Link href="/ban-be/goi-y" className="ui-btn ui-btn-primary mt-4 w-full">
            <UsersRound size={17} />
            Tìm bạn bè
          </Link>
        </section>
        <section className="rounded-2xl bg-blue-50 p-5 dark:bg-blue-950/30">
          <h2 className="text-sm font-bold text-gray-900 dark:text-white">Chia sẻ điều tích cực</h2>
          <p className="mt-1 text-sm leading-5 text-gray-600 dark:text-gray-300">
            Một câu chuyện nhỏ cũng có thể làm ngày của ai đó tốt hơn.
          </p>
        </section>
      </aside>

      {isCreatePostOpen && (
        <Modal isOpen={isCreatePostOpen} onClose={() => setIsCreatePostOpen(false)}>
          <CreatePost onPostSuccess={() => setIsCreatePostOpen(false)} />
        </Modal>
      )}
    </div>
  );
}

'use client'

import {
  Home, Users, MessageCircleMore,
  Bell, User, Sun, Moon, LogOut,
  Plus,
  ShieldUser
} from 'lucide-react'
import { useThemeStore } from '@/stores/themeStore'
import { useUserStore } from '@/stores/userStore'
import { useNotificationStore } from '@/stores/notificationStore'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter, usePathname } from 'next/navigation'
import { useRef, useState, useEffect } from 'react'
import NotificationList from '@/components/notifications/NotificationList'
import UserSearchBox from '@/components/search/UserSearchBox'
import { useHeaderNotifications } from '@/hooks/useHeaderNotifications'
import { authService } from '@/services/authService'
import Modal from '@/components/posts/ModalCreat'
import CreatePost from '@/components/posts/CreatePost'

const navItems = [
  { icon: Home, href: '/', label: 'Trang chủ' },
  { icon: Users, href: '/ban-be/tat-ca', label: 'Bạn bè' },
  { icon: MessageCircleMore, href: '/tin-nhan', label: 'Tin nhắn' },
]

export default function HeaderPC() {
  const { isDark, toggleTheme, init } = useThemeStore()
  const pathname = usePathname()
  const router = useRouter()
  const [showDropdown, setShowDropdown] = useState(false)
  const [showNotiDropdown, setShowNotiDropdown] = useState(false)
  const bellRef = useRef<HTMLButtonElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const { user, clearUser } = useUserStore()
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false)

  // ✅ Lấy số thông báo chưa đọc từ store bằng selector — RẤT QUAN TRỌNG!
  const unreadNotificationCount = useNotificationStore(
    (state) => state.notifications.filter((n) => !n.isRead).length
  )

  const { totalUnreadMessages, markAllAsRead } = useHeaderNotifications()

  useEffect(() => {
    init()
  }, [init])

  const handleLogout = async () => {
    try {
      const response = await authService.logout()
      if (response.message === 'Logout successful') {
        clearUser()
        setShowDropdown(false)
        router.push('/dang-nhap')
      }
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-[72px] items-center justify-between border-b border-gray-200/80 bg-white/90 px-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] backdrop-blur-xl dark:border-dark-border dark:bg-dark-card/90 lg:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="FakeBug - Trang chủ">
          <Image
            src="/lg.png"
            alt=""
            width={40}
            height={40}
            className="rounded-full object-contain"
          />
          <span className="hidden text-lg font-bold tracking-tight text-primary-600 sm:inline dark:text-blue-400">
            FakeBug
          </span>
        </Link>
        <div className="hidden xl:block">
          <UserSearchBox />
        </div>
      </div>

      <nav aria-label="Điều hướng chính" className="absolute left-1/2 hidden h-full -translate-x-1/2 items-center gap-1 sm:flex">
        {navItems.map(({ icon: Icon, href, label }) => {
          const isActive =
            pathname === href ||
            (href === '/ban-be/tat-ca' && pathname.startsWith('/ban-be')) ||
            (href === '/tin-nhan' && pathname.startsWith('/tin-nhan'))

          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              aria-current={isActive ? 'page' : undefined}
              title={label}
              className={`relative flex h-full w-14 items-center justify-center border-b-[3px] transition-colors lg:w-[92px] ${
                isActive
                  ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-800 dark:text-gray-300 dark:hover:bg-dark-hover dark:hover:text-white'
              }`}
            >
              <span className="relative flex h-11 w-11 items-center justify-center rounded-xl">
                <Icon size={24} strokeWidth={isActive ? 2.4 : 2} />
                {href === '/tin-nhan' && totalUnreadMessages > 0 && (
                  <span className="absolute -right-1 -top-1 min-w-5 rounded-full border-2 border-white bg-red-500 px-1 py-0.5 text-center text-[10px] font-bold leading-none text-white dark:border-dark-card">
                    {totalUnreadMessages}
                  </span>
                )}
              </span>
            </Link>
          )
        })}
      </nav>

      <div className="flex flex-1 items-center justify-end gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => setIsCreatePostOpen(true)}
          aria-label="Tạo bài viết"
          className="ui-icon-btn"
        >
          <Plus size={21} />
        </button>
        <div className="relative">
          <button
            ref={bellRef}
            onClick={(e) => {
              e.stopPropagation()
              setShowNotiDropdown(!showNotiDropdown)
            }}
            aria-label="Thông báo"
            aria-expanded={showNotiDropdown}
            className="ui-icon-btn relative"
          >
            <Bell size={20} />
            {unreadNotificationCount > 0 && (
              <span className="absolute -right-1 -top-1 z-10 min-w-5 rounded-full border-2 border-white bg-red-500 px-1 py-0.5 text-center text-[10px] font-bold leading-none text-white dark:border-dark-card">
                {unreadNotificationCount}
              </span>
            )}
          </button>

          {showNotiDropdown && (
            <div
              ref={dropdownRef}
              className="app-scrollbar absolute right-0 z-50 mt-3 max-h-[min(70vh,560px)] w-[min(92vw,400px)] overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-dark-border dark:bg-dark-card"
            >
              <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-dark-border">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text-primary">Thông báo</h3>
                <div className="flex items-center gap-3">
                  <button onClick={markAllAsRead} className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400">
                    Đánh dấu đã đọc
                  </button>
                  <Link href="/thong-bao" className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400">
                    Xem tất cả
                  </Link>
                </div>
              </div>
              <NotificationList />
            </div>
          )}
        </div>

        {/* Avatar dropdown */}
        <div className="relative">
          <button
            aria-label="Tùy chọn tài khoản"
            aria-expanded={showDropdown}
            className="flex h-10 w-10 items-center justify-center rounded-full p-0.5 ring-offset-2 transition hover:ring-2 hover:ring-blue-500 dark:ring-offset-dark-card"
            onClick={() => setShowDropdown(!showDropdown)}
          >
            <div className="h-full w-full overflow-hidden rounded-full bg-gray-200">
              <Image
                src={user?.avatar_url || '/default-avatar.png'}
                width={40}
                height={40}
                className="object-cover"
                alt="Avatar"
              />
            </div>
          </button>


          {showDropdown && (
            <div className="absolute right-0 z-50 mt-3 w-[min(88vw,280px)] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-dark-border dark:bg-dark-card">
              <div className="flex items-center gap-3 border-b border-gray-200 p-4 dark:border-dark-border">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-gray-200">
                  <Image
                    src={user?.avatar_url || '/default-avatar.png'}
                    width={48}
                    height={48}
                    className="object-cover"
                    alt="Avatar"
                  />
                </div>
                <p className="font-semibold text-gray-900 dark:text-dark-text-primary">
                  {user?.first_name} {user?.last_name}
                </p>
              </div>

              <div className="space-y-1 p-2">
                {/* Hiển thị link quản trị nếu là admin */}
                {user?.role === 'admin' && (
                  <Link
                    href="/admin"
                    onClick={() => setShowDropdown(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-800 hover:bg-gray-100 dark:text-dark-text-primary dark:hover:bg-dark-hover"
                  >
                    <ShieldUser size={20} />
                    <span>Đi đến trang quản trị</span>
                  </Link>
                )}
                <Link
                  href="/trang-ca-nhan"
                  onClick={() => setShowDropdown(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-800 hover:bg-gray-100 dark:text-dark-text-primary dark:hover:bg-dark-hover"
                >
                  <User size={20} />
                  <span>Trang cá nhân</span>
                </Link>



                <button
                  onClick={toggleTheme}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-dark-text-primary dark:hover:bg-dark-hover"
                >
                  {isDark ? <Sun size={20} /> : <Moon size={20} />}
                  <span>{isDark ? 'Chế độ sáng' : 'Chế độ tối'}</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                >
                  <LogOut size={20} />
                  <span>Đăng xuất</span>
                </button>
              </div>
            </div>
          )}

        </div>
      </div>

      {isCreatePostOpen && (
        <Modal isOpen={isCreatePostOpen} onClose={() => setIsCreatePostOpen(false)}>
          <CreatePost onPostSuccess={() => setIsCreatePostOpen(false)} />
        </Modal>
      )}
    </header>
  )
}

'use client'

import { Home, Users, Bell, MessageCircleMore, Menu } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useHeaderNotifications } from '@/hooks/useHeaderNotifications'

export default function MobileBottomNav() {
  const pathname = usePathname()
  const { totalUnreadMessages, unreadNotificationCount } = useHeaderNotifications()

  // Kiểm tra xem có phải route /tin-nhan hoặc /tin-nhan/:id hay không
  const isInTinNhanRoute = pathname === '/tin-nhan' || pathname.startsWith('/tin-nhan/')

  // Nếu đang trong route tin-nhan hoặc con của nó thì ẩn BottomNav
  if (isInTinNhanRoute) {
    return null
  }

  const isActive = (path: string) =>
    pathname === path || (path === '/ban-be/tat-ca' && pathname.startsWith('/ban-be'))

  return (
    <nav aria-label="Điều hướng di động" className="fixed inset-x-0 bottom-0 z-50 flex h-[calc(60px+env(safe-area-inset-bottom))] items-start justify-around border-t border-gray-200/90 bg-white/95 px-2 pt-1.5 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(16,24,40,0.06)] backdrop-blur-xl dark:border-dark-border dark:bg-dark-card/95">
      <Link href="/" aria-label="Trang chủ" aria-current={isActive('/') ? 'page' : undefined} className={`flex h-12 min-w-12 flex-col items-center justify-center rounded-xl transition-colors ${isActive('/') ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-300'}`}>
        <Home size={22} strokeWidth={isActive('/') ? 2.5 : 2} />
        <span className="mt-0.5 text-[10px] font-medium">Trang chủ</span>
      </Link>

      <Link href="/ban-be/tat-ca" aria-label="Bạn bè" aria-current={isActive('/ban-be/tat-ca') ? 'page' : undefined} className={`flex h-12 min-w-12 flex-col items-center justify-center rounded-xl transition-colors ${isActive('/ban-be/tat-ca') ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-300'}`}>
        <Users size={22} strokeWidth={isActive('/ban-be/tat-ca') ? 2.5 : 2} />
        <span className="mt-0.5 text-[10px] font-medium">Bạn bè</span>
      </Link>

      <Link href="/tin-nhan" aria-label="Tin nhắn" aria-current={isActive('/tin-nhan') ? 'page' : undefined} className={`relative flex h-12 min-w-12 flex-col items-center justify-center rounded-xl transition-colors ${isActive('/tin-nhan') ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-300'}`}>
        <MessageCircleMore size={22} strokeWidth={isActive('/tin-nhan') ? 2.5 : 2} />
        <span className="mt-0.5 text-[10px] font-medium">Tin nhắn</span>
        {totalUnreadMessages > 0 && (
          <span className="absolute right-1 top-0 min-w-4 rounded-full border-2 border-white bg-red-500 px-1 py-0.5 text-center text-[9px] font-bold leading-none text-white dark:border-dark-card">
            {totalUnreadMessages}
          </span>
        )}
      </Link>

      <Link href="/thong-bao" aria-label="Thông báo" aria-current={isActive('/thong-bao') ? 'page' : undefined} className={`relative flex h-12 min-w-12 flex-col items-center justify-center rounded-xl transition-colors ${isActive('/thong-bao') ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-300'}`}>
        <Bell size={22} strokeWidth={isActive('/thong-bao') ? 2.5 : 2} />
        <span className="mt-0.5 text-[10px] font-medium">Thông báo</span>
        {unreadNotificationCount > 0 && (
          <span className="absolute right-1 top-0 min-w-4 rounded-full border-2 border-white bg-red-500 px-1 py-0.5 text-center text-[9px] font-bold leading-none text-white dark:border-dark-card">
            {unreadNotificationCount}
          </span>
        )}
      </Link>

      <Link href="/menu-mobile" aria-label="Menu" aria-current={isActive('/menu-mobile') ? 'page' : undefined} className={`relative flex h-12 min-w-12 flex-col items-center justify-center rounded-xl transition-colors ${isActive('/menu-mobile') ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-300'}`}>
        <Menu size={22} strokeWidth={isActive('/menu-mobile') ? 2.5 : 2} />
        <span className="mt-0.5 text-[10px] font-medium">Menu</span>
      </Link>
    </nav>
  )
}

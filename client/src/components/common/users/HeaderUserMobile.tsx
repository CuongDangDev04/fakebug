'use client'

import { Plus, Search } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Modal from '@/components/posts/ModalCreat'
import CreatePost from '@/components/posts/CreatePost'

export default function HeaderUserMobile() {
  const router = useRouter()
  const [openCreatePost, setOpenCreatePost] = useState(false)

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between border-b border-gray-200/80 bg-white/90 px-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] backdrop-blur-xl dark:border-dark-border dark:bg-dark-card/90">
        <Link href="/" className="flex items-center gap-2" aria-label="FakeBug - Trang chủ">
          <Image src="/lg.png" alt="" width={36} height={36} className="rounded-full object-contain" />
          <span className="text-lg font-bold tracking-tight text-primary-600 dark:text-blue-400">FakeBug</span>
        </Link>

        <div className="flex items-center gap-2 text-gray-700 dark:text-gray-100">
          <button
            type="button"
            onClick={() => setOpenCreatePost(true)}
            aria-label="Tạo bài viết"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-dark-hover dark:hover:bg-dark-active"
          >
            <Plus size={21} strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={() => router.push('/tim-kiem-mobile')}
            aria-label="Tìm kiếm"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-dark-hover dark:hover:bg-dark-active"
          >
            <Search size={20} strokeWidth={2.2} />
          </button>
        </div>
      </header>

      {/* Modal Tạo Bài Viết */}
      {openCreatePost && (
        <Modal isOpen={openCreatePost} onClose={() => setOpenCreatePost(false)}>
          <CreatePost onPostSuccess={() => setOpenCreatePost(false)} />
        </Modal>
      )}
    </>
  )
}

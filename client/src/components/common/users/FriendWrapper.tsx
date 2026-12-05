'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {  UserPlus, Users, UserCheck,   UserRoundX } from 'lucide-react';
import React from 'react';

export default function FriendWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const sidebarItems = [
        { path: 'tat-ca', label: 'Tất cả bạn bè', icon: Users },
        { path: 'loi-moi-ket-ban-da-nhan', label: 'Lời mời nhận được', icon: UserPlus },
        { path: 'loi-moi-ket-ban-da-gui', label: 'Lời mời đã gửi', icon: UserCheck },
        { path: 'goi-y', label: 'Gợi ý', icon: UserPlus },
        { path: 'danh-sach-chan', label: 'Danh sách bị chặn', icon: UserRoundX}
    ];

    return (
        <div className="flex min-h-full bg-[#f0f2f5] dark:bg-dark-bg">
            <aside className="sticky top-0 hidden h-[calc(100dvh-72px)] w-[280px] shrink-0 flex-col border-r border-gray-200 bg-white p-5 dark:border-dark-border dark:bg-dark-card md:flex">
                <h1 className="mb-5 px-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-dark-text-primary">Bạn bè</h1>
                <nav aria-label="Danh mục bạn bè" className="space-y-1">
                    {sidebarItems.map(({ path, label, icon: Icon }) => (
                        <Link
                            key={path}
                            href={`/ban-be/${path}`}
                            aria-current={pathname === `/ban-be/${path}` ? 'page' : undefined}
                            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 transition-colors ${pathname === `/ban-be/${path}`
                                ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
                                : 'text-gray-700 hover:bg-gray-100 dark:text-dark-text-primary dark:hover:bg-dark-hover'
                                }`}
                        >
                            <span className={`flex h-10 w-10 items-center justify-center rounded-full ${pathname === `/ban-be/${path}` ? 'bg-white text-blue-600 shadow-sm dark:bg-dark-card dark:text-blue-300' : 'bg-gray-100 dark:bg-dark-hover'}`}>
                                <Icon className="h-5 w-5" />
                            </span>
                            <span className="font-medium">{label}</span>
                        </Link>
                    ))}
                </nav>
            </aside>

            <div className="min-w-0 flex-1">
                <div className="mx-auto max-w-[1180px] px-3 py-4 sm:px-5 md:px-8 md:py-7">
                    <nav aria-label="Danh mục bạn bè" className="app-scrollbar sticky top-0 z-10 mb-5 flex gap-2 overflow-x-auto bg-[#f0f2f5]/95 py-2 backdrop-blur dark:bg-dark-bg/95 md:hidden">
                        {sidebarItems.map(({ path, label }) => (
                            <Link
                                key={path}
                                href={`/ban-be/${path}`}
                                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${pathname === `/ban-be/${path}` ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300' : 'border-gray-200 bg-white text-gray-700 dark:border-dark-border dark:bg-dark-card dark:text-white'
                                    }`}
                            >
                                {label}
                            </Link>
                        ))}
                    </nav>
                    {children}
                </div>
            </div>
        </div>
    );
}

// src/components/common/users/FriendSkeletonCard.tsx
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { useThemeStore } from '@/stores/themeStore';

export default function FriendSkeletonCard() {
  const isDark = useThemeStore((state) => state.isDark);

  const darkModeProps = isDark
    ? {
        baseColor: '#3a3b3c',
        highlightColor: '#4e4f50',
      }
    : {};

  return (
    <div className="app-card flex min-w-0 flex-col gap-4 p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full">
          <Skeleton circle height="100%" width="100%" {...darkModeProps} />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton height={18} width="70%" {...darkModeProps} />
          <Skeleton height={14} width="45%" {...darkModeProps} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Skeleton height={40} className="rounded-xl" {...darkModeProps} />
        <Skeleton height={40} className="rounded-xl" {...darkModeProps} />
      </div>
    </div>
  );
}

'use client';
import HeaderUser from "@/components/common/users/HeaderUser";
import AppInit from "./AppInit";
import MobileBottomNav from "@/components/common/users/MobileBottomNav"; // ✅ Import

export default function MainWrapper({
    children,
}: {
    children: React.ReactNode;
}) {

    return (
        <div className="min-h-screen bg-[#f0f2f5] text-[#1c1e21] dark:bg-[#18191a] dark:text-[#e4e6eb]">
            <HeaderUser   />

            <div className="flex min-h-screen pt-14 md:pt-[72px]">
                <main className="w-full min-w-0">
                    <AppInit />
                    {children}
                </main>
            </div>

            <div className="md:hidden">
                <MobileBottomNav />
            </div>
        </div>
    );
}

import Link from "next/link";
import { ProfileDropdown } from "./profile-dropdown";

type LobbyNavbarProps = {
    name: string;
};

export function LobbyNavbar({ name }: LobbyNavbarProps) {
    return (
        <header className="flex flex-wrap items-center justify-between gap-2 border-4 border-[#52644d] bg-[#193b31] px-2 py-3 shadow-[0_8px_0_#102c24] md:gap-4 md:px-4">

            {/* Logo */}
            <Link href="/lobby" className="border-2 border-[#edb74f] bg-[#a5342d] px-2 py-1.5 text-center md:px-6 md:py-2">
                <p className="font-[family-name:var(--font-display)] text-sm md:text-2xl">
                    YAK LEN PHAI
                </p>
                <p className="text-sm font-bold text-[#edb74f] md:text-base">
                    อยากเล่นไพ่
                </p>
            </Link>

            {/* Navigation */}
            <nav className="order-3 flex w-full items-center justify-center gap-3 text-sm md:gap-6 md:text-base lg:order-none lg:w-auto lg:gap-12">
                <Link href="/lobby" className="border-b-4 border-[#edb74f] px-2 py-2 font-bold">
                    หน้าแรก
                </Link>
                <button type="button" disabled>
                    ห้องของฉัน
                </button>
                <button type="button" disabled>
                    วิธีเล่น
                </button>
            </nav>

            {/* Profile */}
            <ProfileDropdown name={name} />
        </header>
    );
}
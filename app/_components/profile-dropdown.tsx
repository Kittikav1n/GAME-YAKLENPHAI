"use client";

import { useEffect, useRef, useState } from "react";
import { LogoutButton } from "./logout-button";

type ProfileDropdownProps = {
    name: string;
};

export function ProfileDropdown({ name }: ProfileDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);

    const dropdownRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!isOpen) return;

        function handleClickOutside(event: PointerEvent) {
            if (
                event.target instanceof Node &&
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        }

        function handleEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setIsOpen(false);
                buttonRef.current?.focus();
            }
        }

        document.addEventListener("pointerdown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("pointerdown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen]);

    return (
        <div ref={dropdownRef} className="relative">

            {/* Profile Button */}
            <button
                ref={buttonRef}
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
                className="flex items-center gap-1.5 border-2 border-[#52644d]
                   bg-[#294b40] px-2 py-1.5 hover:bg-[#365c4e] md:gap-4 md:px-4 md:py-2"
            >
                <div className="text-left">
                    <p className="max-w-20 truncate text-sm font-bold md:max-w-32 md:text-lg">
                        {name}
                    </p>

                    <p className="text-sm text-[#cfcaaa]">
                        โปรไฟล์ของฉัน
                    </p>
                </div>

                <span className="text-[#edb74f]">
                    {isOpen ? "▲" : "▼"}
                </span>
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute right-0 top-full z-50 mt-2
                        flex w-52 flex-col gap-2 border-2
                        border-[#52644d] bg-[#193b31] p-3
                        shadow-[0_6px_0_#102c24]">

                    <button
                        type="button"
                        disabled
                        className="p-3 text-left opacity-60"
                    >
                        โปรไฟล์ของฉัน
                    </button>

                    <button
                        type="button"
                        disabled
                        className="p-3 text-left opacity-60"
                    >
                        ตั้งค่า
                    </button>

                    <hr className="border-[#52644d]" />

                    <div className="flex flex-col bg-[#a5342d] text-center
                          hover:bg-[#ba4035] [&>button]:p-3">
                        <LogoutButton />
                    </div>

                </div>
            )}

        </div>
    );
}
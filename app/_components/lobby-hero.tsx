export function LobbyHero({ onCreate }: { onCreate?: () => void }) {
    return (
        <section className="flex flex-col gap-5 pt-2
                        md:flex-row md:items-center md:justify-between">

            {/* Welcome Text */}
            <div className="flex flex-col gap-2 drop-shadow-[0_2px_3px_#000]">

                <p className="text-lg text-[#edb74f]">
                    กลับเข้าซอยแล้ว
                </p>

                <h1 className="text-3xl font-bold text-[#fff0cb]
                       md:text-4xl xl:text-5xl leading-[1.35]">
                    วันนี้... ตั้งวงไหนดี?
                </h1>

                <p className="text-base text-[#fff0cb] md:text-xl">
                    เลือกเกมที่ชอบ แล้วชวนเพื่อนมาล้อมวงด้วยกัน
                </p>

            </div>

            {/* Create Room Button */}
            <button
                type="button"
                disabled={!onCreate}
                onClick={onCreate}
                className="flex min-h-14 w-full shrink-0 items-center
                   justify-center gap-6 border-4 border-[#f8ce76]
                   bg-[#edb74f] px-6 py-2 text-xl xl:py-3 xl:text-2xl font-bold
                   text-[#202f2b] shadow-[0_6px_0_#202f2b]
                   md:w-52 lg:w-60 xl:w-72"
            >
                <span className="text-3xl">+</span>
                สร้างห้อง
            </button>

        </section>
    );
}
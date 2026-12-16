import { GameCard } from "./game-card";

const games = [
    {
        id: "pokdeng",
        number: "01",
        title: "ป๊อกเด้ง",
        description: "ลุ้นไพ่ตาใหม่\nไปพร้อมคนคุ้นเคย",
    },
    {
        id: "dummy",
        number: "02",
        title: "ดัมมี่",
        description: "จัดชุดไพ่ให้ลงตัว\nสนุกได้ทั้งวง",
    },
    {
        id: "kaeng",
        number: "03",
        title: "ไพ่แคง",
        description: "วางไพ่ วางแผน\nแล้วล้อมวงกันต่อ",
    },
];

export function GameList() {
    return (
        <section>

            {/* Section Header */}
            <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 drop-shadow-[0_2px_3px_#000] xl:mb-5">
                <h2 className="text-2xl font-bold text-[#fff0cb]">
                    เลือกเกม
                </h2>

                <p className="text-base text-[#fff0cb] md:text-lg">
                    วงสนุกของคนคุ้นเคย
                </p>
            </div>

            {/* Game Cards */}
            <div className="grid grid-cols-1 gap-y-6 md:grid-cols-3 md:gap-4 lg:gap-6">
                {games.map((game) => (
                    <GameCard
                        key={game.id}
                        number={game.number}
                        title={game.title}
                        description={game.description}
                    />
                ))}
            </div>

        </section>
    );
}
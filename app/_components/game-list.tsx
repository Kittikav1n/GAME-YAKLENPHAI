import { GameCard } from "./game-card";

export type LobbyGame = {
    code: string;
    name: string;
    minPlayers: number;
    maxPlayers: number;
};

const descriptions: Record<string, string> = {
    POK_DENG: "ลุ้นไพ่ตาใหม่\nไปพร้อมคนคุ้นเคย",
    DUMMY: "จัดชุดไพ่ให้ลงตัว\nสนุกได้ทั้งวง",
    KHAENG: "วางไพ่ วางแผน\nแล้วล้อมวงกันต่อ",
};

export function GameList({ games, onSelect }: {
    games: LobbyGame[];
    onSelect: (game: LobbyGame) => void;
}) {
    if (!games.length) return <p>ยังไม่มีเกมเปิดให้บริการ</p>;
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
                {games.map((game, index) => (
                    <GameCard
                        key={game.code}
                        number={String(index + 1).padStart(2, "0")}
                        title={game.name}
                        description={descriptions[game.code] ?? game.name}
                        onSelect={() => onSelect(game)}
                    />
                ))}
            </div>

        </section>
    );
}
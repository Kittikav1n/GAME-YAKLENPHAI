import Image from "next/image";

type GameCardProps = {
    number: string;
    title: string;
    description: string;
    onSelect: () => void;
};

export function GameCard({
    number,
    title,
    description,
    onSelect,
}: GameCardProps) {
    return (
        <article
            className="flex xl:min-h-[clamp(16rem,28vh,19rem)] flex-col justify-between
                 gap-4 border-4 border-[#c5a364]
                 bg-[#fff0cb] p-4 lg:p-5 xl:p-6
                 shadow-[0_8px_0_#152c26]"
        >
            {/* Game Information */}
            <div>
                <p className="text-sm font-bold text-[#a58b56]">
                    {number}
                </p>

                <div className="mt-3 flex items-start justify-between gap-2">
                    <div>
                        <h3 className="text-2xl lg:text-3xl xl:text-4xl leading-[1.3] font-bold text-[#a5342d]">
                            {title}
                        </h3>

                        <p className="mt-2 whitespace-pre-line text-base lg:text-lg text-[#52644d]">
                            {description}
                        </p>
                    </div>

                    {/* Card Artwork */}
                    <div className="relative h-16 w-16 shrink-0 md:max-lg:w-12 lg:h-20 lg:w-20 xl:mr-2 xl:h-28 xl:w-28">
                        <Image
                            src="/ylp/auth-card-left.svg"
                            alt=""
                            width={56}
                            height={80}
                            className="absolute left-0 h-auto w-3/5 -rotate-12"
                        />

                        <Image
                            src="/ylp/auth-card-right.svg"
                            alt=""
                            width={56}
                            height={80}
                            className="absolute right-0 h-auto w-3/5 rotate-12"
                        />
                    </div>
                </div>
            </div>

            {/* Select Game */}
            <button
                type="button"
                onClick={onSelect}
                aria-label={`เลือกเกม${title}`}
                className="w-full border-4 border-[#8c2c25]
                   bg-[#a5342d] py-2 text-lg xl:py-3 xl:text-xl font-bold
                   text-[#fff0cb]
                   shadow-[0_5px_0_#152c26]"
            >
                เลือกเกม
            </button>
        </article>
    );
}
export function MyRoom() {
  return (
    <section className="flex flex-col justify-between gap-3
                        border-4 border-[#957542] bg-[#493426]
                        p-4 lg:p-5 xl:p-6 shadow-[0_8px_0_#241b15]">

      <div>
        <h2 className="text-2xl font-bold text-[#fff0cb]">
          ห้องของฉัน
        </h2>

        <p className="mt-2 text-base text-[#cfcaaa] lg:text-lg">
          ยังไม่มีห้องที่กำลังเล่น
        </p>

        <p className="text-base text-[#cfcaaa] lg:text-lg">
          เลือกเกม หรือสร้างห้องเพื่อเริ่มวง
        </p>
      </div>

      <button
        type="button"
        disabled
        className="flex items-center justify-between
                   text-xl font-bold text-[#edb74f]"
      >
        ไปสร้างห้อง
        <span>▶</span>
      </button>

    </section>
  );
}
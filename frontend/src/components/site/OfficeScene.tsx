import type { ReactNode } from "react";

type Look = "short" | "long" | "hijab" | "beard";

type PersonProps = {
  x: number;
  skin: string;
  hair: string;
  shirt: string;
  look: Look;
  /** Raise one arm (pointing at the wall screen). */
  point?: boolean;
};

/** One seated team member: shoulders, neck, face and hair. The table is drawn on top of the lower body. */
function Person({ x, skin, hair, shirt, look, point }: PersonProps) {
  const head = 300;
  return (
    <g>
      {look === "long" && (
        <path d={`M${x - 50} ${head + 90} q-8 -110 50 -118 q58 8 50 118 z`} fill={hair} />
      )}
      {look === "hijab" && (
        <path d={`M${x - 70} ${head + 100} q-6 -150 70 -150 q76 0 70 150 z`} fill={hair} />
      )}
      <path d={`M${x - 78} 490 q-6 -112 38 -132 h80 q44 20 38 132 z`} fill={shirt} />
      {look === "hijab" && (
        <path d={`M${x - 52} ${head + 50} q52 70 104 0 l24 70 h-152 z`} fill={hair} />
      )}
      <rect x={x - 12} y={head + 28} width={24} height={34} rx={8} fill={skin} />
      {point && (
        <g>
          <path
            d={`M${x + 66} 392 q50 -30 70 -110`}
            stroke={shirt}
            strokeWidth={26}
            strokeLinecap="round"
            fill="none"
          />
          <circle cx={x + 136} cy={276} r={13} fill={skin} />
        </g>
      )}
      <ellipse cx={x} cy={head} rx={40} ry={46} fill={skin} />
      {look === "short" && (
        <path
          d={`M${x - 42} ${head - 8} q-4 -58 42 -56 q46 -2 42 56 q-22 -30 -42 -30 q-20 0 -42 30 z`}
          fill={hair}
        />
      )}
      {look === "beard" && (
        <>
          <path
            d={`M${x - 42} ${head - 8} q-4 -58 42 -56 q46 -2 42 56 q-20 -26 -42 -26 q-22 0 -42 26 z`}
            fill={hair}
          />
          <path
            d={`M${x - 38} ${head + 6} q4 52 38 54 q34 -2 38 -54 q-14 24 -38 22 q-24 2 -38 -22 z`}
            fill={hair}
          />
        </>
      )}
      {look === "long" && (
        <path
          d={`M${x - 42} ${head - 6} q-2 -56 42 -54 q44 -2 42 54 q-26 -26 -42 -26 q-16 0 -42 26 z`}
          fill={hair}
        />
      )}
      {look === "hijab" && (
        <path
          d={`M${x - 46} ${head - 14} q0 -58 46 -58 q46 0 46 58 q-46 -22 -92 0 z`}
          fill={hair}
        />
      )}
      <circle cx={x - 15} cy={head + 2} r={3.2} fill="#0a1f2b" />
      <circle cx={x + 15} cy={head + 2} r={3.2} fill="#0a1f2b" />
      <path
        d={`M${x - 11} ${head + 22} q11 10 22 0`}
        stroke="#0a1f2b"
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

function Laptop({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y} width={130} height={80} rx={8} fill="#dbe6e4" />
      <rect
        x={x}
        y={y}
        width={130}
        height={80}
        rx={8}
        fill="none"
        stroke="#b4c7c4"
        strokeWidth={2}
      />
      <path
        d={`M${x + 65} ${y + 24} l16 9 v18 l-16 9 l-16 -9 v-18 z`}
        fill="none"
        stroke="#14c8b4"
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path d={`M${x - 10} ${y + 80} h150 l-8 10 h-134 z`} fill="#b4c7c4" />
    </g>
  );
}

function Plant({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-34 0 h68 l-8 70 h-52 z" fill="#c98f6b" />
      <path d="M0 0 q-70 -60 -40 -150 q40 40 40 150" fill="#2f9e8f" />
      <path d="M0 0 q10 -110 70 -140 q10 80 -70 140" fill="#3bb8a6" />
      <path d="M0 0 q-10 -120 10 -170 q36 70 -10 170" fill="#1f7f73" />
    </g>
  );
}

/** Flat illustration of the Systivora team working together at a table (no photo, no blue). */
export function OfficeScene({ className }: { className?: string | undefined }): ReactNode {
  return (
    <svg
      viewBox="0 40 1200 640"
      role="img"
      aria-label="Illustration of the Systivora team working together on laptops in a bright office"
      className={className}
    >
      <rect width={1200} height={560} fill="#e9f4f1" />
      <rect y={560} width={1200} height={240} fill="#d2e5e0" />
      <rect y={552} width={1200} height={10} fill="#c1d9d3" />

      <rect x={60} y={70} width={300} height={310} rx={14} fill="#ffffff" />
      <rect x={76} y={86} width={268} height={278} rx={6} fill="#d6ebe6" />
      <rect x={96} y={240} width={46} height={124} fill="#a9cbc4" />
      <rect x={150} y={190} width={58} height={174} fill="#93bdb5" />
      <rect x={216} y={260} width={50} height={104} fill="#a9cbc4" />
      <rect x={274} y={220} width={56} height={144} fill="#93bdb5" />
      <rect x={208} y={86} width={4} height={278} fill="#ffffff" />
      <rect x={76} y={222} width={268} height={4} fill="#ffffff" />
      <circle cx={290} cy={130} r={22} fill="#f4ecd0" />

      <rect x={770} y={70} width={360} height={220} rx={16} fill="#0f2a33" />
      <rect
        x={770}
        y={70}
        width={360}
        height={220}
        rx={16}
        fill="none"
        stroke="#1d4650"
        strokeWidth={4}
      />
      <g stroke="#40ebd9" strokeWidth={6} strokeLinecap="round" opacity={0.9}>
        <path d="M800 110 h120" />
        <path d="M818 134 h90" stroke="#9fd8cf" />
        <path d="M818 158 h140" stroke="#9fd8cf" />
        <path d="M800 182 h100" />
        <path d="M818 206 h70" stroke="#9fd8cf" />
        <path d="M800 230 h130" />
      </g>
      <g fill="#14c8b4">
        <rect x={980} y={190} width={22} height={60} rx={4} />
        <rect x={1012} y={160} width={22} height={90} rx={4} />
        <rect x={1044} y={130} width={22} height={120} rx={4} />
        <rect x={1076} y={105} width={22} height={145} rx={4} />
      </g>

      <rect x={440} y={90} width={90} height={110} rx={8} fill="#ffffff" />
      <rect x={452} y={102} width={66} height={86} rx={4} fill="#14c8b4" opacity={0.25} />
      <path
        d="M485 124 l14 8 v16 l-14 8 l-14 -8 v-16 z"
        fill="none"
        stroke="#0a9a8d"
        strokeWidth={4}
      />
      <rect x={560} y={110} width={150} height={14} rx={7} fill="#c1d9d3" />
      <rect x={560} y={136} width={100} height={14} rx={7} fill="#c1d9d3" />

      <Plant x={60} y={470} scale={1.1} />
      <Plant x={1150} y={474} scale={0.95} />

      <Person x={300} skin="#e2b08e" hair="#2b1d17" shirt="#14b8a6" look="short" />
      <Person x={510} skin="#c88e6a" hair="#0a3a44" shirt="#0a2a35" look="hijab" />
      <Person x={720} skin="#d9a27c" hair="#1f1511" shirt="#f1e2c6" look="beard" point />
      <Person x={920} skin="#e8bf9d" hair="#3a2418" shirt="#2f9e8f" look="long" />

      <rect x={160} y={470} width={880} height={28} rx={12} fill="#b98d63" />
      <rect x={160} y={494} width={880} height={8} fill="#9c7350" opacity={0.5} />
      <rect x={210} y={498} width={18} height={150} rx={4} fill="#9c7350" />
      <rect x={972} y={498} width={18} height={150} rx={4} fill="#9c7350" />

      <Laptop x={235} y={398} />
      <Laptop x={445} y={398} />
      <Laptop x={855} y={398} />
      <rect x={648} y={448} width={86} height={22} rx={4} fill="#ffffff" />
      <rect x={652} y={444} width={78} height={8} rx={3} fill="#14c8b4" />
      <rect x={760} y={438} width={30} height={32} rx={6} fill="#ffffff" />
      <path d="M790 446 q16 4 0 18" stroke="#ffffff" strokeWidth={5} fill="none" />
      <rect x={400} y={440} width={28} height={30} rx={6} fill="#14c8b4" />

      <ellipse cx={600} cy={690} rx={470} ry={20} fill="#0a1f2b" opacity={0.08} />
    </svg>
  );
}

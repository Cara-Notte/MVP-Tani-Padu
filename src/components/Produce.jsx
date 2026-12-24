// Hand-drawn produce, in the flat outlined style of painted warung banners.
const ink = "#16301f";
const line = { stroke: ink, strokeWidth: 4, strokeLinecap: "round", strokeLinejoin: "round" };
const shine = { fill: "none", stroke: "#fff", strokeWidth: 5, strokeLinecap: "round", opacity: 0.75 };

function Cabai() {
  return (
    <>
      <g transform="rotate(16 60 60)">
        <path
          {...line}
          fill="#c4200f"
          d="M34 40C62 33 97 54 106 101c1 8-6 9-10 3C83 80 63 72 41 70 25 68 20 45 34 40Z"
        />
      </g>
      <path
        {...line}
        fill="#ee3a24"
        d="M31 27c31-7 66 17 73 68 1 9-7 10-10 3C83 73 62 62 38 59 20 57 16 31 31 27Z"
      />
      <path {...shine} d="M42 37c17 0 33 9 43 26" />
      <path {...line} fill="#2f9e4f" d="M20 27c6-9 19-10 26-3-1 7-3 11-7 13-5-3-8-2-11 3-5-2-8-7-8-13Z" />
      <path {...line} fill="none" stroke={ink} strokeWidth="11" d="M28 24C25 16 19 11 11 10" />
      <path fill="none" stroke="#2f9e4f" strokeWidth="5" strokeLinecap="round" d="M28 24C25 16 19 11 11 10" />
    </>
  );
}

function Tomat() {
  return (
    <>
      <path
        {...line}
        fill="#f0452b"
        d="M60 32c25-12 50 4 50 33 0 28-22 45-50 45S10 93 10 65c0-29 25-45 50-33Z"
      />
      <path fill="#c92a14" d="M108 62c1 28-20 46-48 46-20 0-36-8-44-22 14 9 30 11 48 8 22-4 38-14 44-32Z" />
      <path {...shine} d="M24 60c1-10 6-17 14-20" />
      <path
        {...line}
        fill="none"
        d="M60 32c25-12 50 4 50 33 0 28-22 45-50 45S10 93 10 65c0-29 25-45 50-33Z"
      />
      <path
        {...line}
        fill="#2f9e4f"
        d="M60 34c-8 1-13 6-15 15-6-6-12-8-21-6 5-8 13-13 23-13-4-5-9-7-15-7 9-6 19-4 25 3 0-6 1-11 5-16l7 4c-3 4-4 8-4 12 7-6 16-7 24-2-6 1-10 3-13 7 9 1 16 6 20 14-8-3-15-2-21 4-2-9-7-14-15-15Z"
      />
    </>
  );
}

function Jagung() {
  const kernels = [];
  for (let row = 0; row < 7; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      if ((row < 1 || row > 6) && (column === 0 || column === 3)) continue;
      kernels.push(
        <rect
          key={`${row}-${column}`}
          x={39.5 + column * 10.5}
          y={15 + row * 10.5}
          width="9"
          height="8.5"
          rx="3.5"
          fill={(row + column) % 3 ? "#ffe066" : "#fff0a3"}
        />
      );
    }
  }
  return (
    <g transform="rotate(18 60 60)">
      <path {...line} fill="#f7b500" d="M60 5c17 0 26 20 26 48S77 104 60 104 34 81 34 53 43 5 60 5Z" />
      {kernels}
      <path {...line} fill="#2f9e4f" d="M61 113C36 113 18 88 21 46c12 9 20 20 24 33 5 12 10 22 16 34Z" />
      <path {...line} fill="#57bd5e" d="M59 113c25 0 43-22 41-60-13 7-21 17-26 29-4 11-9 20-15 31Z" />
      <path
        fill="none"
        stroke={ink}
        strokeWidth="3"
        strokeLinecap="round"
        opacity=".55"
        d="M30 66c4 14 11 27 21 38M90 72c-4 12-10 22-19 32"
      />
    </g>
  );
}

function Bawang() {
  return (
    <>
      <path {...line} fill="none" strokeWidth="3.5" d="M52 104l-5 10M60 106v11M68 104l6 9" />
      <path
        {...line}
        fill="#e9c08f"
        d="M53 42C55 28 52 17 45 8c9 2 14 6 17 12 2-6 6-9 12-12-4 11-6 22-4 34Z"
      />
      <path
        {...line}
        fill="#b0286d"
        d="M60 36c8 9 44 15 44 43 0 18-21 28-44 28S16 97 16 79c0-28 36-34 44-43Z"
      />
      <path
        fill="none"
        stroke="#7d164a"
        strokeWidth="4"
        strokeLinecap="round"
        d="M60 44c-3 18-3 38 0 58M68 46c14 13 18 32 13 51M52 46C38 59 34 78 39 97"
      />
      <path {...shine} stroke="#ffc3de" d="M26 78c1-9 6-15 14-20" />
    </>
  );
}

function Bayam() {
  const leaf = "M0 0C-19-8-24-32-13-50-9-57-4-61 0-66 4-61 9-57 13-50 24-32 19-8 0 0Z";
  return (
    <>
      <path {...line} strokeWidth="12" fill="none" d="M60 72 46 112M60 72l1 42M60 72l15 39" />
      <path
        fill="none"
        stroke="#8fd06a"
        strokeWidth="5"
        strokeLinecap="round"
        d="M60 72 46 112M60 72l1 42M60 72l15 39"
      />
      {[
        [-62, 54, 66, 0.92, "#1f7d3c"],
        [62, 66, 66, 0.92, "#1f7d3c"],
        [-29, 56, 68, 1, "#2f9e4f"],
        [30, 64, 68, 1, "#2f9e4f"],
        [0, 60, 74, 1.02, "#4cb85a"]
      ].map(([angle, x, y, scale, fill]) => (
        <g key={angle} transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
          <path {...line} fill={fill} d={leaf} />
          <path
            fill="none"
            stroke="#c9f0a8"
            strokeWidth="3"
            strokeLinecap="round"
            d="M0-6v-44M0-20l-9-9M0-20l9-9M0-34l-7-7M0-34l7-7"
          />
        </g>
      ))}
      <path {...line} fill="#ffc91f" d="M47 80c8 4 18 4 27 0l2 11c-10 4-21 4-31 0Z" />
    </>
  );
}

function Beras() {
  return (
    <>
      <path {...line} fill="#fff" d="M25 42C30 22 45 12 61 12s30 10 35 30Z" />
      <path
        fill="none"
        stroke="#b9c7bd"
        strokeWidth="3.5"
        strokeLinecap="round"
        d="M47 27l5 3M62 20l5 3M73 30l-5 3M58 34l5 1M40 36l5-1M81 37l-4-3"
      />
      <path
        {...line}
        fill="#f4f7f2"
        d="M20 44c26 7 55 7 81 0 9 22 8 46 0 66-27 6-54 6-81 0-9-20-9-44 0-66Z"
      />
      <path fill="#d5dfd6" d="M98 47c8 21 7 42 0 61-12 3-24 4-37 4 15-6 29-26 37-65Z" />
      <path {...line} fill="#ffc91f" d="M17 38c28 9 59 9 87 0 4 4 4 9 1 13-29 9-60 9-89 0-3-4-3-9 1-13Z" />
      <path fill="none" stroke="#17703b" strokeWidth="4" strokeLinecap="round" d="M60 104V72" />
      <path
        fill="#17703b"
        d="M60 74c-5-4-5-9 0-14 5 5 5 10 0 14Zm-3 9c-7 0-10-4-10-11 7 1 10 5 10 11Zm6 0c0-6 3-10 10-11 0 7-3 11-10 11Zm-6 12c-7 0-10-4-10-11 7 1 10 5 10 11Zm6 0c0-6 3-10 10-11 0 7-3 11-10 11Z"
      />
    </>
  );
}

function Keranjang() {
  return (
    <>
      <path {...line} fill="none" strokeWidth="5" d="M26 54C28 24 42 10 60 10s32 14 34 44" />
      <path {...line} fill="#dca65c" d="M12 52h96l-10 52c-24 8-52 8-76 0Z" />
      <path
        fill="none"
        stroke="#9a6526"
        strokeWidth="4"
        d="M16 70h88M19 87h82M34 54l5 52M52 54l3 55M70 54l-3 55M88 54l-6 52"
      />
      <path {...line} fill="none" d="M12 52h96l-10 52c-24 8-52 8-76 0Z" />
      <path {...line} fill="#efc07c" d="M8 46c0-4 2-6 6-6h92c4 0 6 2 6 6v5c0 4-2 6-6 6H14c-4 0-6-2-6-6Z" />
    </>
  );
}

const drawings = {
  beras: Beras,
  cabai: Cabai,
  tomat: Tomat,
  bayam: Bayam,
  jagung: Jagung,
  bawang: Bawang,
  keranjang: Keranjang
};

const keywords = [
  ["cabai", /cab(ai|e)|lombok|rawit/],
  ["bawang", /bawang/],
  ["tomat", /tomat/],
  ["jagung", /jagung|palawija/],
  ["beras", /beras|padi|gabah|ketan/],
  ["bayam", /bayam|sayur|kangkung|sawi|selada|kacang|daun/]
];

/** Finds the closest drawing for a product, commodity or category name. */
export function produceFor(...names) {
  for (const name of names) {
    const text = String(name || "").toLowerCase();
    const match = keywords.find(([, pattern]) => pattern.test(text));
    if (match) return match[0];
  }
  return "keranjang";
}

export function Produce({ name, size = 48, className = "" }) {
  const Drawing = drawings[name] || Keranjang;
  return (
    <svg
      className={`produce ${className}`}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
    >
      <Drawing />
    </svg>
  );
}

/** A caping, the woven cone hat farmers wear in the field. */
export function Caping({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path
        fill="#ffc91f"
        stroke={ink}
        strokeWidth="3"
        strokeLinejoin="round"
        d="M24 7c3 0 4 2 6 5l15 19c2 3 1 5-2 6-12 4-26 4-38 0-3-1-4-3-2-6l15-19c2-3 3-5 6-5Z"
      />
      <path
        fill="none"
        stroke={ink}
        strokeWidth="2"
        strokeLinecap="round"
        d="M18 14c4 2 8 2 12 0M11 23c8 4 18 4 26 0M24 9v29M18 15 12 37M30 15l6 22"
      />
    </svg>
  );
}

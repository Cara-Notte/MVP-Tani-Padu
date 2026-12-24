const paths = {
  home: ["m3 10.5 9-7 9 7", "M5.5 9v11h13V9", "M10 20v-6h4v6"],
  market: [
    "M4 10v10h16V10",
    "M3 6l1.5-3h15L21 6v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0V6Z",
    "M9.5 20v-5h5v5"
  ],
  cart: ["M3 4h2.2l2.3 11.2h10.3L20 7.5H6", "M9 19.8h.01", "M16.5 19.8h.01"],
  user: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z", "M4.5 20.5a7.5 7.5 0 0 1 15 0"],
  sprout: [
    "M12 21v-9",
    "M12 14c-4.5 0-7.5-2.8-7.5-7.5C9 6.5 12 9.3 12 14Z",
    "M12 11c0-4 2.8-7 7.5-7 0 4.5-3 7-7.5 7"
  ],
  chart: ["M4 4v16h16", "m7.5 14.5 3.5-4 3 2.5 5-6"],
  search: ["M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z", "m20 20-4-4"],
  plus: ["M12 5v14", "M5 12h14"],
  minus: ["M5 12h14"],
  close: ["M6 6l12 12", "M18 6 6 18"],
  back: ["M19 12H5", "m11 6-6 6 6 6"],
  next: ["M5 12h14", "m13 6 6 6-6 6"],
  check: ["m5 12.5 4.5 4.5L19 7.5"],
  alert: ["M12 4 2.8 20h18.400L12 4Z", "M12 10v4.5", "M12 17.3h.01"],
  up: ["M12 19V5", "m6 11 6-6 6 6"],
  down: ["M12 5v14", "m6 13 6 6 6-6"],
  flat: ["M5 12h14"],
  edit: ["M4 20h4L19 9l-4-4L4 16v4Z", "m13 7 4 4"],
  trash: ["M4 7h16", "M9 7V4h6v3", "M6 7l1 13h10l1-13", "M10 11v5", "M14 11v5"],
  pause: ["M9 5v14", "M15 5v14"],
  play: ["M7 5l12 7-12 7V5Z"],
  logout: ["M14 4h5v16h-5", "M15 12H4", "m8 8-4 4 4 4"],
  bank: ["M12 4 4 8.5h16L12 4Z", "M6 11v6", "M10 11v6", "M14 11v6", "M18 11v6", "M4 20h16"],
  qr: ["M4 4h6v6H4z", "M14 4h6v6h-6z", "M4 14h6v6H4z", "M14 14h2v2h-2z", "M20 14v6h-4", "M14 20h.01"],
  wallet: ["M4 7h15v12H4z", "M4 7l11-3v3", "M19 11h-4a2 2 0 0 0 0 4h4"],
  bike: [
    "M5.5 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
    "M18.5 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
    "M8 17h5l3.5-3L15 6h-3",
    "M3 11.5h7.5L13 17"
  ],
  truck: [
    "M3 6h11v10H3z",
    "M14 10h4l3 3v3h-7z",
    "M7 19.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
    "M17.5 19.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"
  ]
};

export function Icon({ name, size = 20 }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {(paths[name] || []).map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

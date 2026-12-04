export function BrandMark() {
  return (
    <a
      href="#top"
      className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2.5"
          y="2.5"
          width="19"
          height="19"
          rx="4"
          className="stroke-slate-900 dark:stroke-slate-100"
          strokeWidth="1.75"
        />
        <path
          d="M8 16.5L12 7.5L16 16.5"
          className="stroke-slate-900 dark:stroke-slate-100"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9.6 13.5H14.4"
          className="stroke-blue-600 dark:stroke-blue-400"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
      <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0">
        Alder
      </span>
    </a>
  );
}

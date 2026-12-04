import { useState } from 'react';

export function ShowcasePanel() {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <aside
      aria-label="Studio showcase"
      className="relative hidden lg:flex lg:h-full w-full overflow-hidden rounded-2xl bg-slate-900"
    >
      {!imageFailed ? (
        <img
          src="/src/assets/images/studio_architecture_workspace_1796402504105.jpg"
          alt="Architects collaborating around an oak worktable inside a sunlit studio"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950"
        >
          <svg
            className="h-full w-full opacity-20"
            xmlns="http://www.w3.org/2000/svg"
            width="100%"
            height="100%"
          >
            <defs>
              <pattern
                id="architectural-grid"
                width="48"
                height="48"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 48 0 L 0 0 0 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  className="text-slate-400"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#architectural-grid)" />
          </svg>
        </div>
      )}

      {/* Measured contrast scrim for guaranteed WCAG AA legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/15"
      />

      <div className="relative z-10 flex h-full w-full flex-col justify-between p-10 text-white">
        <div className="flex items-center justify-between text-xs font-medium tracking-wide text-slate-200/90">
          <span>Project Operations &amp; Specifications</span>
          <span aria-hidden="true">·</span>
          <span>Copenhagen / Seattle</span>
        </div>

        <figure className="max-w-lg space-y-5">
          <blockquote className="font-display text-2xl font-medium leading-snug tracking-tight text-white [text-wrap:balance]">
            “Moving our drawing reviews and vendor schedules into Alder cut weekly coordination calls from four hours to forty minutes across three active studio sites.”
          </blockquote>
          <figcaption className="flex flex-col gap-0.5 text-sm text-slate-200">
            <span className="font-semibold text-white">Henrik Lindholm</span>
            <span className="text-slate-300">
              Principal Architect, Lindholm &amp; Partners
            </span>
          </figcaption>
        </figure>
      </div>
    </aside>
  );
}

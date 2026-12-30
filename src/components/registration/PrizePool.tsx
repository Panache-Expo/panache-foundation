export function PrizePool({ fr }: { fr: boolean }) {
  return (
    <p className="relative isolate overflow-hidden rounded-[15px] bg-[#084b32] px-[5%] py-[5.5%] text-[#fffef2] [container-type:inline-size]">
      <svg
        aria-hidden="true"
        className="absolute inset-0 -z-10 h-full w-full"
        viewBox="0 0 600 200"
        preserveAspectRatio="none"
        fill="none"
        stroke="#a5daa3"
        strokeWidth="1.3"
      >
        <g opacity=".32">
          {Array.from({ length: 38 }, (_, i) => (
            <path
              key={i}
              d={`M ${120 + 14 * i} 230 Q ${280 + 12 * i} ${154 - 3 * i} 650 ${95 - 6 * i}`}
            />
          ))}
        </g>
        <g opacity=".22">
          {Array.from({ length: 20 }, (_, i) => (
            <path
              key={i}
              d={`M -10 ${78 + 7 * i} Q 190 ${174 + 2 * i} 350 ${165 + 6 * i} T 630 ${240 + 4 * i}`}
            />
          ))}
        </g>
      </svg>
      <span className="mb-3 block text-[18px] font-medium leading-[1.1] tracking-[-0.022em] min-[900px]:text-[4.9cqw]">
        {fr ? "Dotation totale" : "Prize pool"}
      </span>
      <strong className="block whitespace-nowrap text-[13.4cqw] font-semibold leading-[0.98] tracking-[-0.045em]">
        {fr ? "1 000 000" : "1,000,000"}{" "}
        <span className="font-display text-[6cqw] font-medium italic leading-none tracking-[-0.035em]">
          FCFA
        </span>
      </strong>
    </p>
  );
}

type Row = { day: string; hours: number[] };

function colorFor(value: number, max: number) {
  if (max === 0) return "#f1f5f9";
  const t = value / max;
  const from = [224, 242, 254]; // sky-100
  const to = [3, 105, 161]; // sky-700
  const rgb = from.map((c, i) => Math.round(c + (to[i] - c) * t));
  return `rgb(${rgb.join(",")})`;
}

export default function HeatmapGrid({ data }: { data: Row[] }) {
  const max = Math.max(1, ...data.flatMap((r) => r.hours));

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-1 text-xs">
        <thead>
          <tr>
            <th className="w-10" />
            {Array.from({ length: 24 }, (_, h) => (
              <th key={h} className="pb-1 font-normal text-slate-400">
                {h % 3 === 0 ? h : ""}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.day}>
              <td className="pr-2 text-right font-medium text-slate-500">{row.day}</td>
              {row.hours.map((value, hour) => (
                <td key={hour}>
                  <div
                    title={`${row.day} ${hour}:00 — ${value} tashrif`}
                    className="h-4 w-4 rounded-sm sm:h-5 sm:w-5"
                    style={{ backgroundColor: colorFor(value, max) }}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

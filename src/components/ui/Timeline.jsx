export default function Timeline({ events = [] }) {
  if (!events?.length) {
    return <p className="text-sm text-text-muted">—</p>;
  }

  return (
    <div className="space-y-4">
      {events.map((event, i) => (
        <div key={i} className="flex gap-3">
          <div className="flex flex-col items-center">
            <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
            {i < events.length - 1 && <div className="w-px flex-1 bg-border mt-1" />}
          </div>
          <div className="pb-4 flex-1">
            <p className="text-sm text-slate-200">{event.event || event.action}</p>
            <p className="text-xs text-text-muted">
              {event.date} {event.user && `— ${event.user}`}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

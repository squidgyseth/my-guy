// The live room: the crew's real messages from the RoomMessage records, in the
// Oasis look. Shared by /room and the admin "Agent room" tab.
import { useEffect, useRef } from "react";
import { C, Face, cleanText, hhmm, Mention } from "@/components/oasis/OasisRoom";
import JsonCard from "@/components/room/JsonCard";

function Row({ item, grouped }) {
  const text = cleanText(item);
  return (
    <div className={`flex items-start gap-3 ${grouped ? "mt-2" : "mt-5"} ${item.root ? "ml-6 border-l pl-4 sm:ml-10" : ""}`} style={item.root ? { borderColor: C.line } : undefined}>
      <span className="w-9 shrink-0">{!grouped && <Face who={item.who} size={34} />}</span>
      <div className="min-w-0 max-w-[720px]">
        {!grouped && (
          <p className="mb-1 text-[13px]">
            <span className="font-semibold">{item.name}</span>
            <span className="ml-2" style={{ color: C.muted }}>{hhmm(item.at)}</span>
            {item.root && <span className="ml-2 text-[11px]" style={{ color: C.muted }}>in thread</span>}
          </p>
        )}
        <div className="rounded-2xl px-3.5 py-2 text-[14px] leading-[1.45]" style={{ background: C.bubble }}>
          {item.who === "human" && item.to.map((k) => <Mention key={k} k={k} />)}
          {text}
          {item.who !== "human" && item.to.length > 0 && (
            <span>
              {" "}
              {item.to.map((k) => (
                <Mention key={k} k={k} />
              ))}
            </span>
          )}
          <JsonCard data={item.data} />
        </div>
      </div>
    </div>
  );
}

export default function LiveRoom({ data, className = "" }) {
  const feed = data?.feed || [];
  const ref = useRef(null);

  useEffect(() => {
    const list = ref.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [feed.length]);

  return (
    <div ref={ref} className={`h-full overflow-y-auto px-4 pb-6 pt-4 sm:px-8 ${className}`}>
      {feed.length === 0 && (
        <p className="py-16 text-center text-[14px]" style={{ color: C.muted }}>
          Nothing in the room yet. Post a brief, or start the full studio.
        </p>
      )}
      {feed.map((item, i) => (
        <Row key={item.id} item={item} grouped={i > 0 && feed[i - 1].who === item.who} />
      ))}
    </div>
  );
}
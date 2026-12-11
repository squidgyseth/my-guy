import { cn } from "@/lib/utils";

const SPAN = {
  score: "col-span-12 lg:col-span-8 lg:row-span-2",
  thread: "col-span-12 lg:col-span-4 lg:row-span-2",
  answers: "col-span-12 lg:col-span-7 lg:row-span-2",
  rivals: "col-span-12 lg:col-span-5 lg:row-span-2",
  small: "col-span-12 sm:col-span-6 lg:col-span-3",
  site: "col-span-12 lg:col-span-5 lg:row-span-2",
  questions: "col-span-12 sm:col-span-6 lg:col-span-4 lg:row-span-2",
  fresh: "col-span-12 sm:col-span-6 lg:col-span-3 lg:row-span-2",
  crew: "col-span-12 lg:row-span-2",
  full: "col-span-12",
};

export default function BentoBoard({ items, filter = "all" }) {
  const visible = items.filter(
    (item) => filter === "all" || (item.cats || []).includes(filter),
  );

  return (
    <div className="grid grid-cols-12 gap-3 lg:auto-rows-[240px] lg:grid-flow-row-dense">
      {visible.map((item, index) => (
        <div
          key={item.key}
          style={{ animationDelay: `${Math.min(index, 10) * 40}ms` }}
          className={cn(SPAN[item.span || "small"], "card-in min-h-[180px]")}
        >
          {item.node}
        </div>
      ))}
    </div>
  );
}
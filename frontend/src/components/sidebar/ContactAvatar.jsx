import heyAIAvatar from "../../assets/heyai.png";

export default function ContactAvatar({ contact, presence }) {
  if (contact.isAI) {
    return <img src={heyAIAvatar} alt="" className="size-10 shrink-0 rounded-full object-cover" />;
  }

  const initials = contact.name?.trim().split(/\s+/).slice(0, 2)
    .map((word) => word[0]).join("").toUpperCase();
  return (
    <span aria-hidden="true" title={presence ?? undefined} className="relative grid size-10 shrink-0 place-items-center rounded-full bg-emerald-950 font-semibold text-emerald-200">
      {initials || "?"}
      {presence && (
        <span className={"absolute right-0 bottom-0 size-3 rounded-full border-2 border-[#15191d] " + (presence === "Online" ? "bg-emerald-400" : "bg-zinc-500")} />
      )}
    </span>
  );
}

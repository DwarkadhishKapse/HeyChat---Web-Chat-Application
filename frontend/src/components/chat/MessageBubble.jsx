import ReactMarkdown from "react-markdown";

export default function MessageBubble({ message, time, isOwn, delivered, seen, onImageClick, onVideoClick }) {
  const { messageType, content, fileUrl, fileName, fileSize } = message;
  const status = seen ? "Seen" : delivered ? "Delivered" : "Sent";
  const alignment = isOwn ? "justify-end" : "justify-start";
  const bubble = isOwn ? "rounded-br-md bg-emerald-900" : "rounded-bl-md bg-[#252a30]";

  return (
    <article aria-label={isOwn ? "Sent message" : "Received message"} className={`mb-2 flex w-full shrink-0 ${alignment}`}>
      <div className={`min-w-0 max-w-[85%] wrap-anywhere rounded-2xl px-3 py-2 text-sm text-white sm:max-w-[70%] ${bubble}`}>
        {(!messageType || messageType === "text") && (
          <div className="message-text" dir="auto">
            <ReactMarkdown disallowedElements={["img"]}>{content}</ReactMarkdown>
          </div>
        )}

        {messageType === "image" && (
          <button type="button" aria-label="Open image preview" onClick={() => onImageClick(fileUrl)} className="block rounded-lg">
            <img src={fileUrl} alt={fileName || "Image attachment"} loading="lazy" className="max-h-60 rounded-lg hover:opacity-90" />
          </button>
        )}

        {messageType === "video" && (
          <div>
            <video src={fileUrl} controls preload="metadata" className="max-h-60 rounded-lg" />
            <button type="button" onClick={() => onVideoClick(fileUrl)} className="mt-1 text-xs underline">Open video preview</button>
          </div>
        )}

        {messageType === "file" && (
          <a href={fileUrl} download target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-lg bg-black/20 p-2">
            <span aria-hidden="true" className="text-xl">📎</span>
            <div className="min-w-0">
              <p className="truncate text-sm">{fileName}</p>
              {Number.isFinite(fileSize) && <p className="text-[10px] opacity-70">{(fileSize / 1024).toFixed(1)} KB</p>}
            </div>
          </a>
        )}

        <div className="mt-1 flex items-center justify-end gap-1">
          <p className="text-[10px] opacity-60">{time}</p>
          {isOwn && (
            <span title={status} aria-label={status} className={"text-xs " + (seen ? "text-emerald-200" : "text-zinc-300")}>
              {delivered || seen ? "✓✓" : "✓"}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

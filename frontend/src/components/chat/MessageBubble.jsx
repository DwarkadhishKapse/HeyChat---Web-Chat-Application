import React from "react";
import ReactMarkdown from "react-markdown";

const MessageBubble = ({
  message,
  time,
  isOwn,
  delivered,
  seen,
  onImageClick,
  onVideoClick,
}) => {
  const { messageType, content, fileUrl, fileName, fileSize } = message;

  const mediaUrl = fileUrl;

  const status = seen ? "Seen" : delivered ? "Delivered" : "Sent";

  return (
    <div
      className={`max-w-[85%] shrink-0 wrap-anywhere rounded-2xl px-3 py-2 text-sm mb-2 sm:max-w-[70%]
        ${
          isOwn
            ? "ml-auto bg-emerald-900 text-white rounded-br-md"
            : "mr-auto bg-[#252a30] text-white rounded-bl-md"
        }`}
    >
      {/* TEXT MESSAGE */}
      {messageType === "text" && (
        <div className="message-text">
          <ReactMarkdown disallowedElements={["img"]}>{content}</ReactMarkdown>
        </div>
      )}

      {/* IMAGE MESSAGE */}
      {messageType === "image" && (
        <button type="button" aria-label="Open image preview" onClick={() => onImageClick(mediaUrl)} className="block rounded-lg">
          <img src={mediaUrl} alt={fileName || "Image attachment"} loading="lazy" className="max-h-60 rounded-lg hover:opacity-90" />
        </button>
      )}

      {/* VIDEO MESSAGE */}
      {messageType === "video" && (
        <div>
          <video src={mediaUrl} controls preload="metadata" className="max-h-60 rounded-lg" />
          <button type="button" onClick={() => onVideoClick(mediaUrl)} className="mt-1 text-xs underline">Open video preview</button>
        </div>
      )}

      {/* FILE MESSAGE */}
      {messageType === "file" && (
        <a
          href={mediaUrl}
          download
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 bg-black/20 p-2 rounded-lg"
        >
          <span className="text-xl">📎</span>
          <div className="max-w-45">
            <p className="text-sm truncate">{fileName}</p>
            {Number.isFinite(fileSize) && <p className="text-[10px] opacity-70">{(fileSize / 1024).toFixed(1)} KB</p>}
          </div>
        </a>
      )}

      {/* TIME + STATUS */}
      <div className="flex justify-end items-center gap-1 mt-1">
        <p className="text-[10px] opacity-60">{time}</p>
        {isOwn && (
          <span title={status} aria-label={status} className={"text-xs " + (seen ? "text-emerald-200" : "text-zinc-300")}>
            {delivered || seen ? "✓✓" : "✓"}
          </span>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;

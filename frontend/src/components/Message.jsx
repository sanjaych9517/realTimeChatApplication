import React from "react";
import { BsCheck2All } from "react-icons/bs";
import { useSelector } from "react-redux";

const Message = ({ message }) => {
  const { authUser, selectedUser } = useSelector((store) => store.user);
  const isSender = authUser?._id === message?.senderId;

  const formattedTime = message?.time
    ? message.time
    : message?.createdAt
      ? new Date(message.createdAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "";

  return (
    <div
      className={`flex w-full items-end gap-2 ${
        isSender ? "justify-end" : "justify-start"
      }`}
    >
      {!isSender && (
        <img
          src={
            selectedUser?.profilePhoto ||
            "https://i.pinimg.com/originals/5a/e1/74/5ae174023bbb4a5dfe8baaf9aca8af7d.jpg?nii=t"
          }
          alt={selectedUser?.fullName || "Sender"}
          className="mb-4 h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-slate-700 sm:h-8 sm:w-8"
        />
      )}

      <div className="flex min-w-0 max-w-[82%] flex-col sm:max-w-[70%] lg:max-w-[60%]">
        <div
          className={`rounded-2xl px-3.5 py-2 shadow-sm sm:px-4 sm:py-2.5 ${
            isSender
              ? "rounded-br-xs bg-indigo-600 text-white"
              : "rounded-bl-xs border border-slate-700/60 bg-slate-800 text-slate-100"
          }`}
        >
          <p className="break-words text-sm leading-relaxed sm:text-[15px]">
            {message?.message}
          </p>
        </div>

        <div
          className={`mt-1 flex items-center gap-1 px-1 ${
            isSender ? "justify-end" : "justify-start"
          }`}
        >
          <span className="text-[10px] text-slate-400 sm:text-[11px]">
            {formattedTime}
          </span>
          {isSender && (
            <BsCheck2All
              size={14}
              className="text-sky-400"
              aria-label="Message sent"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Message;

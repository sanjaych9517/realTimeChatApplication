import React, { useEffect, useRef } from "react";
import Message from "./Message";
import useGetMessages from "../hooks/useGetMessages";
import { useDispatch, useSelector } from "react-redux";
import { addMessage } from "../redux/messageSlice";

const Messages = () => {
  useGetMessages();
  const { selectedUser } = useSelector((store) => store.user);
  const { messages } = useSelector((store) => store.message);
  const { socket } = useSelector((store) => store.socket);
  const dispatch = useDispatch();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (newMessage) => {
      if (!newMessage) return;

      const senderId = String(
        newMessage?.senderId?._id || newMessage?.senderId || "",
      );
      const receiverId = String(
        newMessage?.receiverId?._id || newMessage?.receiverId || "",
      );
      const activeUserId = String(selectedUser?._id || "");

      if (
        !activeUserId ||
        senderId === activeUserId ||
        receiverId === activeUserId
      ) {
        dispatch(addMessage(newMessage));
      }
    };

    socket.on("newMessage", handleNewMessage);
    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, [socket, selectedUser?._id, dispatch]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages?.length, selectedUser?._id]);

  const list = Array.isArray(messages) ? messages : [];

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden overscroll-contain px-3 py-3 sm:px-5 sm:py-4 scrollbar-thin [scrollbar-color:#334155_transparent]">
      <div className="my-2 flex items-center justify-center">
        <span className="rounded-full border border-slate-700/60 bg-slate-800/80 px-3.5 py-1 text-[11px] font-medium text-slate-400">
          Today
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 sm:gap-3">
        {list.length === 0 ? (
          <div className="my-auto flex flex-col items-center justify-center py-10 text-center">
            <p className="text-sm text-slate-400">
              Send a message to start chatting with{" "}
              <span className="font-semibold text-slate-200">
                {selectedUser?.fullName || "user"}
              </span>
            </p>
          </div>
        ) : (
          list.map((message, index) => (
            <Message key={message?._id || index} message={message} />
          ))
        )}
      </div>

      <div ref={messagesEndRef} />
    </div>
  );
};

export default Messages;

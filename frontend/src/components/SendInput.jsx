import React, { useState } from "react";
import { IoIosSend } from "react-icons/io";
import { FiSmile } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import toast from "react-hot-toast";
import { addMessage } from "../redux/messageSlice";

const SendInput = () => {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const dispatch = useDispatch();
  const { selectedUser } = useSelector((store) => store.user);
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8080";

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed || !selectedUser?._id || sending) return;

    setSending(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `${apiUrl}/api/v1/message/send/${selectedUser._id}`,
        { message: trimmed },
        {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          withCredentials: true,
        },
      );

      if (res?.data?.newMessage) {
        dispatch(addMessage(res.data.newMessage));
      }
      setMessage("");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  return (
    <form
      onSubmit={onSubmitHandler}
      className="flex w-full items-center gap-2 sm:gap-3"
    >
      <button
        type="button"
        aria-label="Choose emoji"
        className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-800 hover:text-indigo-400 sm:flex"
      >
        <FiSmile size={22} />
      </button>

      <div className="flex min-w-0 flex-1 items-center rounded-2xl border border-slate-700/70 bg-slate-800/80 px-3 transition focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 sm:px-4">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            selectedUser
              ? `Message ${selectedUser.fullName}...`
              : "Select a chat to send a message"
          }
          disabled={!selectedUser?._id}
          aria-label="Type a message"
          className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-500 disabled:cursor-not-allowed sm:py-3.5 sm:text-base"
        />
      </div>

      <button
        type="submit"
        disabled={!message.trim() || !selectedUser?._id || sending}
        aria-label="Send message"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-950/30 transition duration-200 hover:bg-indigo-500 active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-500 disabled:shadow-none sm:h-12 sm:w-12"
      >
        <IoIosSend size={24} />
      </button>
    </form>
  );
};

export default SendInput;

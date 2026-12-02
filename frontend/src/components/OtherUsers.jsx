import React from "react";
import OtherUser from "./OtherUser";
import useGetOtherUsers from "../hooks/useGetOtherUsers";
import { useSelector } from "react-redux";

const OtherUsers = () => {
  useGetOtherUsers();
  const { otherUsers } = useSelector((store) => store.user);

  if (!Array.isArray(otherUsers) || otherUsers.length === 0) {
    return (
      <p className="px-2 py-3 text-xs text-slate-400">No other users found</p>
    );
  }

  return (
    <div
      className="flex flex-col gap-1 overflow-y-auto
        overscroll-contain py-1
        scrollbar-thin
        [scrollbar-color:#334155_transparent]"
    >
      {otherUsers.map((user) => (
        <OtherUser key={user._id} user={user} />
      ))}
    </div>
  );
};

export default OtherUsers;

import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setSelectedUser } from "../redux/userSlice";

const OtherUser = ({ user }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { selectedUser, onlineUsers } = useSelector((store) => store.user);

  if (!user?._id) return null;

  const isOnline =
    Array.isArray(onlineUsers) &&
    onlineUsers.map(String).includes(String(user._id));
  const isSelected = selectedUser?._id === user._id;

  const handleUserClick = () => {
    dispatch(setSelectedUser(user));
    navigate(`/home/${user._id}`);
  };

  return (
    <div
      onClick={handleUserClick}
      className={`flex cursor-pointer items-center gap-3 rounded-lg p-2 transition hover:bg-slate-800 ${
        isSelected ? "bg-slate-800" : ""
      }`}
    >
      <div className="relative shrink-0">
        <img
          src={user?.profilePhoto}
          alt={user?.fullName || "user-profile"}
          className="h-12 w-12 rounded-full object-cover"
        />
        {isOnline && (
          <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-slate-900 bg-blue-500"></span>
        )}
      </div>

      <div className="min-w-0">
        <p className="truncate font-medium text-white">{user?.fullName}</p>
      </div>
    </div>
  );
};

export default OtherUser;

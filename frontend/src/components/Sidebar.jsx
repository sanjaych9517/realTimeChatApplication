import { useState, useEffect } from "react";
import { FaSearch } from "react-icons/fa";
import { FiLogOut } from "react-icons/fi";
import OtherUsers from "./OtherUsers";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  setAuthUser,
  setOtherUsers,
  setSelectedUser,
} from "../redux/userSlice";

const Sidebar = () => {
  const [search, setSearch] = useState("");
  const [allUsers, setAllUsers] = useState([]);

  const { otherUsers, authUser } = useSelector((store) => store.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const apiUrl = (
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_BASE_URL ||
    ""
  ).replace(/\/+$/, "");

  useEffect(() => {
    if (Array.isArray(otherUsers) && otherUsers.length > 0 && !search.trim()) {
      setAllUsers(otherUsers);
    }
  }, [otherUsers, search]);

  const filterUsers = (queryText, listToSearch) => {
    const query = queryText.trim().toLowerCase();
    if (!query) return listToSearch;

    return listToSearch.filter((user) => {
      const fullName = String(user?.fullName || "").toLowerCase();
      const userName = String(user?.userName || "").toLowerCase();
      return fullName.includes(query) || userName.includes(query);
    });
  };

  const logoutHandler = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${apiUrl}/api/v1/user/logout`, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      localStorage.removeItem("authUser");
      localStorage.removeItem("token");
      setAllUsers([]);
      setSearch("");
      dispatch(setAuthUser(null));
      dispatch(setSelectedUser(null));
      dispatch(setOtherUsers(null));
      toast.success(res.data?.message || "Logged out successfully");
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Logout failed");
    }
  };

  const searchSubmitHandler = (e) => {
    e.preventDefault();
    const baseList =
      allUsers.length > 0
        ? allUsers
        : Array.isArray(otherUsers)
          ? otherUsers
          : [];
    const query = search.trim();

    if (!query) {
      dispatch(setOtherUsers(baseList));
      return;
    }

    const filtered = filterUsers(query, baseList);
    if (filtered.length > 0) {
      dispatch(setOtherUsers(filtered));
    } else {
      toast.error("User not found");
    }
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearch(val);

    const baseList =
      allUsers.length > 0
        ? allUsers
        : Array.isArray(otherUsers)
          ? otherUsers
          : [];

    if (!val.trim()) {
      dispatch(setOtherUsers(baseList));
      return;
    }

    const filtered = filterUsers(val, baseList);
    dispatch(setOtherUsers(filtered));
  };

  if (!authUser) return null;

  return (
    <aside className="flex h-full min-h-0 w-full flex-col overflow-hidden border-r border-slate-700/60 bg-slate-900 text-white md:rounded-2xl md:border md:shadow-xl">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-700/60 px-4 py-3.5 sm:px-5">
        <div className="min-w-0">
          <h2 className="truncate text-base font-bold tracking-wide sm:text-lg">
            Chats
          </h2>
          <p className="truncate text-xs text-slate-400">
            {authUser?.fullName}
          </p>
        </div>
      </div>

      <div className="shrink-0 p-3">
        <form
          onSubmit={searchSubmitHandler}
          className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 focus-within:border-indigo-500"
        >
          <FaSearch className="shrink-0 text-xs text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={handleSearchChange}
            placeholder="Search or start new chat"
            aria-label="Search conversations"
            className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-white outline-none placeholder:text-slate-400"
          />
        </form>
      </div>

      <div className="flex min-h-0 flex-1 flex-col px-2">
        <span className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Recent chats
        </span>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
          <OtherUsers />
        </div>
      </div>

      <div className="shrink-0 border-t border-slate-700/60 p-3">
        <button
          onClick={logoutHandler}
          type="button"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400"
        >
          <FiLogOut size={17} />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

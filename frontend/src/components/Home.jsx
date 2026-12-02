import React, { useEffect } from "react";
import Sidebar from "./Sidebar";
import MessageContainer from "./MessageContainer";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { setAuthUser, setSelectedUser } from "../redux/userSlice";

const readSavedUser = () => {
  try {
    const raw = localStorage.getItem("authUser");
    if (!raw || raw === "undefined" || raw === "null") return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
};

const Home = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch();
  const { authUser, otherUsers, selectedUser } = useSelector(
    (store) => store.user,
  );

  useEffect(() => {
    if (authUser) return;

    const savedUser = readSavedUser();
    if (savedUser) {
      dispatch(setAuthUser(savedUser));
    } else {
      navigate("/login", { replace: true });
    }
  }, [authUser, dispatch, navigate]);

  useEffect(() => {
    if (!id) {
      dispatch(setSelectedUser(null));
      return;
    }
    if (Array.isArray(otherUsers) && otherUsers.length > 0) {
      const matched = otherUsers.find((u) => u._id === id);
      if (matched) {
        dispatch(setSelectedUser(matched));
      }
    }
  }, [id, otherUsers, dispatch]);

  if (!authUser) return null;

  const isChatOpen = Boolean(id || selectedUser);

  return (
    <div className="h-dvh w-full overflow-hidden bg-slate-950 md:p-3 lg:p-4">
      <div className="mx-auto flex h-full w-full max-w-7xl overflow-hidden bg-slate-900 md:gap-3 md:rounded-2xl md:border md:border-slate-700/60 md:bg-transparent md:shadow-2xl">
        <div
          className={`h-full w-full shrink-0 md:w-80 lg:w-96 ${
            isChatOpen ? "hidden md:flex" : "flex"
          }`}
        >
          <Sidebar />
        </div>

        <div
          className={`h-full min-w-0 flex-1 ${
            isChatOpen ? "flex" : "hidden md:flex"
          }`}
        >
          <MessageContainer />
        </div>
      </div>
    </div>
  );
};

export default Home;

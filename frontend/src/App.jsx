import "./App.css";
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import Signup from "./components/Signup";
import Login from "./components/Login";
import Home from "./components/Home";
import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { io } from "socket.io-client";
import { setSocket } from "./redux/socketSlice";
import { setOnlineUsers } from "./redux/userSlice";

function App() {
  const { authUser } = useSelector((store) => store.user);
  const dispatch = useDispatch();
  const loggedInUserId = authUser?._id ? String(authUser._id) : null;

  const router = useMemo(
    () =>
      createBrowserRouter([
        {
          path: "/",
          element: authUser ? <Home /> : <Navigate to="/login" replace />,
        },
        {
          path: "/home",
          element: authUser ? <Home /> : <Navigate to="/login" replace />,
        },
        {
          path: "/home/:id",
          element: authUser ? <Home /> : <Navigate to="/login" replace />,
        },
        {
          path: "/signup",
          element: authUser ? <Navigate to="/" replace /> : <Signup />,
        },
        {
          path: "/login",
          element: authUser ? <Navigate to="/" replace /> : <Login />,
        },
        {
          path: "*",
          element: <Navigate to={authUser ? "/" : "/login"} replace />,
        },
      ]),
    [authUser],
  );

  useEffect(() => {
    if (!loggedInUserId) {
      dispatch(setSocket(null));
      dispatch(setOnlineUsers([]));
      return;
    }

    const socketUrl = (
      import.meta.env.VITE_API_URL ||
      import.meta.env.VITE_BASE_URL ||
      "http://localhost:8080"
    ).replace(/\/+$/, "");

    const socketConnection = io(socketUrl, {
      query: { userId: loggedInUserId },
      withCredentials: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    dispatch(setSocket(socketConnection));

    const handleOnlineUsers = (onlineUsers) => {
      const normalized = Array.isArray(onlineUsers)
        ? onlineUsers.map(String)
        : [];
      dispatch(setOnlineUsers(normalized));
    };

    socketConnection.on("getOnlinesUsers", handleOnlineUsers);

    return () => {
      socketConnection.off("getOnlinesUsers", handleOnlineUsers);
      socketConnection.close();
      dispatch(setSocket(null));
    };
  }, [loggedInUserId, dispatch]);

  return (
    <div className="bg-[url('/background-image.avif')] bg-cover bg-center h-dvh w-full overflow-hidden flex justify-center items-center sm:p-2 md:p-4 font-sans">
      <RouterProvider router={router} />
    </div>
  );
}

export default App;

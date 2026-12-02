import "./App.css";
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import Signup from "./components/Signup";
import Login from "./components/Login";
import Home from "./components/Home";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import io from "socket.io-client";
import { setSocket } from "./redux/socketSlice";
import { setOnlineUsers } from "./redux/userSlice";

function App() {
  const { authUser } = useSelector((store) => store.user);
  const dispatch = useDispatch();

  const router = createBrowserRouter([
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
  ]);

  useEffect(() => {
    if (!authUser?._id) {
      dispatch(setSocket(null));
      return;
    }

    const socketUrl = import.meta.env.VITE_API_URL || "http://localhost:8080";
    const socketConnection = io(socketUrl, {
      query: { userId: authUser._id },
      withCredentials: true,
    });

    dispatch(setSocket(socketConnection));

    socketConnection.on("getOnlinesUsers", (onlineUsers) => {
      dispatch(setOnlineUsers(onlineUsers));
    });

    return () => {
      socketConnection.close();
      dispatch(setSocket(null));
    };
  }, [authUser, dispatch]);

  return (
    <div className="bg-[url('/background-image.avif')] bg-cover bg-center h-dvh w-full overflow-hidden flex justify-center items-center sm:p-2 md:p-4 font-sans">
      <RouterProvider router={router} />
    </div>
  );
}

export default App;

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { setAuthUser } from "../redux/userSlice";

const Login = () => {
  const [user, setUser] = useState({
    userName: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8080";
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    try {
      const res = await axios.post(`${apiUrl}/api/v1/user/login`, user, {
        withCredentials: true,
      });

      if (res.data?.success) {
        const loggedInUser = res.data.user || res.data;

       if (loggedInUser) {
         localStorage.setItem("authUser", JSON.stringify(loggedInUser));
         if (res.data?.token) {
           localStorage.setItem("token", res.data.token);
         }
         dispatch(setAuthUser(loggedInUser));
       }

        toast.success(res.data.message || "Login successful!");
        setUser({
          userName: "",
          password: "",
        });
        navigate("/home", { replace: true });
      } else {
        toast.error(res.data?.message || "Login failed");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh w-full flex-col items-center justify-center px-4 text-black font-sans">
      <div className="w-full max-w-md rounded-2xl border border-white/25 bg-white/85 p-6 shadow-2xl backdrop-blur-md sm:p-8">
        <h1 className="mb-6 text-center text-2xl font-bold text-slate-900 sm:text-3xl">
          Login
        </h1>

        <form onSubmit={onSubmitHandler}>
          <div className="mb-4">
            <label
              className="mb-1.5 block text-sm font-medium text-slate-700"
              htmlFor="username"
            >
              Username
            </label>
            <input
              id="username"
              value={user.userName}
              type="text"
              placeholder="Enter username"
              required
              onChange={(e) => setUser({ ...user, userName: e.target.value })}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-600"
            />
          </div>

          <div className="mb-4">
            <label
              className="mb-1.5 block text-sm font-medium text-slate-700"
              htmlFor="password"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={user.password}
              placeholder="Enter password"
              required
              onChange={(e) => setUser({ ...user, password: e.target.value })}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-600"
            />
          </div>

          <p className="my-4 text-center text-sm text-slate-700">
            Don&apos;t have an account?{" "}
            <Link
              to="/signup"
              className="font-semibold text-indigo-600 underline hover:text-indigo-500"
            >
              Sign Up
            </Link>
          </p>

          <button
            type="submit"
            disabled={loading}
            className="h-11 w-full rounded-xl bg-slate-900 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;

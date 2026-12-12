import { useEffect } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { setOtherUsers } from "../redux/userSlice";

const useGetOtherUsers = () => {
  const dispatch = useDispatch();
  const baseUrl = (
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_BASE_URL ||
    ""
  ).replace(/\/+$/, "");

  useEffect(() => {
    const fetchOtherUsers = async () => {
      if (!baseUrl) {
        console.log("Get other users error: API base URL is not defined");
        return;
      }

      try {
        const token = localStorage.getItem("token");

        const res = await axios.get(`${baseUrl}/api/v1/user/`, {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        const usersList = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.users)
            ? res.data.users
            : [];

        dispatch(setOtherUsers(usersList));
      } catch (error) {
        console.log(
          "Get other users error:",
          error.response?.data || error.message,
        );
      }
    };

    fetchOtherUsers();
  }, [dispatch, baseUrl]);
};

export default useGetOtherUsers;

import axios from "axios";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setMessages } from "../redux/messageSlice";

const useGetMessages = () => {
  const { selectedUser } = useSelector((store) => store.user);
  const dispatch = useDispatch();

  const selectedUserId = selectedUser?._id;
  const apiUrl = (
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_BASE_URL ||
    ""
  ).replace(/\/+$/, "");

  useEffect(() => {
    const fetchMessages = async () => {
      if (!selectedUserId || !apiUrl) return;
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(
          `${apiUrl}/api/v1/message/${selectedUserId}`,
          {
            withCredentials: true,
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          },
        );
        dispatch(setMessages(res.data));
      } catch (error) {
        console.log(error);
      }
    };

    fetchMessages();
  }, [selectedUserId, apiUrl, dispatch]);
};

export default useGetMessages;

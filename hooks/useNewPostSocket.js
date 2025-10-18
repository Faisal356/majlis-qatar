import useSocketStore from "@/store/useSocketStore";
import { useEffect, useState } from "react";

export default function useNewPostSocket() {
  const [latestPost, setLatestPost] = useState(null);
  const {socket} = useSocketStore();

  useEffect(() => {
    if(!socket) return;
    socket.on("newPost", (post) => {
      setLatestPost(post);
    });

    return () => {
      socket.off("newPost");
    };
  }, []);

  return latestPost;
}

import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import GamePage from "./pages/GamePage";
import HomePage from "./pages/HomePage";
import SignupLogin from "./pages/SignupLogin";
import FriendsPage from "./pages/FriendsPage";
import socket, { connectSocket } from "./services/socket";
import { userNameAtom } from "./utils/store/ChessAtom";
import { useState } from "react";
import { onlineUsersAtom, userIdAtom } from "./utils/store/authAtom";
import toast from "react-hot-toast";
import { friendsDataAtom, refreshFriendsAtom } from "./utils/store/friendsAtom";
import { MessagePage } from "./pages/MessagePage";
import { showMessageToast } from "./utils/store/messageToast";
import { refreshChatsAtom } from "./utils/store/messageAtom";
import { ENV } from "./config/env";
import ChallengeToast from "./components/ChallengeToast";

function App() {
  const [username, setUsername] = useAtom(userNameAtom);
  const [onlineUsers, setOnlineUsers] = useAtom(onlineUsersAtom);
  const [friendsData, setFriensData] = useAtom(friendsDataAtom);
  const userId = useAtomValue(userIdAtom);
  const [refreshFriends, setRefreshFriends] = useAtom(refreshFriendsAtom);
  const setRefreshChat = useSetAtom(refreshChatsAtom);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onConnect = () => console.log("Socket connected:", socket.id);
    const onError = (err) => console.log("Socket error:", err.message);
    const onRecevedFriendRequiest = (res) =>
      toast(`${res.message}!`, { icon: "🙌", style: { borderRadius: "10px" } });
    const onFrendRequestAccept = (res) => {
      toast.success(res.message);
      setRefreshFriends((prev) => prev + 1);
    };
    const onGotMessage = (res) => { if(location.pathname == "/game"){return} ;showMessageToast(res.username, res.message); console.log(res);setRefreshChat((prev)=> prev + 1) };

    const onGotChallege = (res) => {
        toast.custom((t) => (
            <ChallengeToast
                t={t}
                challenge={res}
                onAccept={handleAcceptChallenge}
                onReject={handleRejectChallenge}
            />
        ), {
            duration: Infinity
        });
    };

    const handleAcceptChallenge = (challenge) => {
        socket.emit("acceptChallenge", {
            challengeId: challenge.challengeId
        }, (res) => {
            if (res.success) {
                toast.success("Challenge accepted!");
            } else {
                toast.error(res.message);
            }
        });
    };

    const handleRejectChallenge = (challenge) => {
        socket.emit("rejectChallenge", {
            challengeId: challenge.challengeId
        });
    };

    // server says the game is ready, so go to the game page
    const onChallengeStarted = () => {
        navigate("/game");
    };

    socket.on("connect", onConnect);
    socket.on("connect_error", onError);
    socket.on("onlineUsersUpdate", (users) => {
      setOnlineUsers(new Set(users));
    });
    socket.on("newFriendRequest", onRecevedFriendRequiest);
    socket.on("friendRequestAccepted", onFrendRequestAccept);
    socket.on("gotMessage", onGotMessage);
    socket.on("gotChallenge", onGotChallege);
    socket.on("challengeStarted", onChallengeStarted);

    // ask the server if the cookie is valid; connect only if logged in
    fetch(`${ENV.API_URL}/auth/me`, { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success) {
          setUsername(data.username);
          connectSocket();
        }
      })
      .catch(() => {});

    return () => {
      socket.off("connect", onConnect);
      socket.off("connect_error", onError);
      socket.off("onlineUsersUpdate");
      socket.off("newFriendRequest", onRecevedFriendRequiest);
      socket.off("friendRequestAccepted", onFrendRequestAccept);
      socket.off("gotMessage", onGotMessage);
      socket.off("gotChallenge", onGotChallege);
      socket.off("challengeStarted", onChallengeStarted);
    };
  }, []);

  useEffect(() => {
    if (!userId) return;

    const loadFriendsData = () => {
      socket.emit("getFriendsData", { userId }, (response) => {
        if (response.success) {
          setFriensData({
            friends: response.friends,
            requests: response.requests,
            rejected: response.rejected,
          });
        }
      });
    };

    loadFriendsData(); // initial load
    socket.on("newFriendRequest", loadFriendsData); // live update

    return () => {
      socket.off("newFriendRequest", loadFriendsData);
    };
  }, [userId, setFriensData, refreshFriends]);

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="/game" element={<GamePage />} />
      <Route path="/home" element={<HomePage />} />
      <Route path="/signup" element={<SignupLogin />} />
      <Route path="/login" element={<SignupLogin />} />
      <Route path="/friends" element={<FriendsPage />} />
      <Route path="/messages" element={<MessagePage />} />
      <Route path="/messages/:userId" element={<MessagePage />} />
    </Routes>
  );
}

export default App;
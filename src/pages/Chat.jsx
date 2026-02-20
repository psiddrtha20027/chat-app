import { format } from "date-fns";
import { useEffect, useState, useRef } from "react";
import { auth } from "../firebase/config";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  doc,
  setDoc,
  updateDoc,
  getDocs,
  deleteDoc
} from "firebase/firestore";
import { db } from "../firebase/config";
import { signOut } from "firebase/auth";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import EmojiPicker from "emoji-picker-react";

export default function Chat() {
  const currentUser = auth.currentUser;
  const bottomRef = useRef(null);
  const storage = getStorage();

  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const [recording, setRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);

  // 🔹 Fetch Users
  useEffect(() => {
    const fetchUsers = async () => {
      const snapshot = await getDocs(collection(db, "users"));
      const userList = snapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((u) => u.id !== currentUser.uid);

      setUsers(userList);
    };
    fetchUsers();
  }, []);

  const getChatId = (uid1, uid2) =>
    uid1 > uid2 ? uid1 + "_" + uid2 : uid2 + "_" + uid1;

  // 📩 Send Text
  const sendMessage = async () => {
    if (!message.trim() || !selectedUser) return;

    const chatId = getChatId(currentUser.uid, selectedUser.id);

    await addDoc(collection(db, "chats", chatId, "messages"), {
      text: message,
      senderId: currentUser.uid,
      createdAt: serverTimestamp(),
      seen: false
    });

    setMessage("");
  };

  // 🎙 Voice Recording
  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    const chunks = [];

    recorder.ondataavailable = (e) => chunks.push(e.data);

    recorder.onstop = async () => {
      const blob = new Blob(chunks);
      const storageRef = ref(storage, `voice/${Date.now()}.webm`);
      await uploadBytes(storageRef, blob);
      const audioURL = await getDownloadURL(storageRef);

      const chatId = getChatId(currentUser.uid, selectedUser.id);

      await addDoc(collection(db, "chats", chatId, "messages"), {
        audio: audioURL,
        senderId: currentUser.uid,
        createdAt: serverTimestamp(),
        seen: false
      });
    };

    recorder.start();
    setMediaRecorder(recorder);
    setRecording(true);
  };

  const stopRecording = () => {
    mediaRecorder.stop();
    setRecording(false);
  };

  // 📥 Fetch Messages
  useEffect(() => {
    if (!selectedUser) return;

    const chatId = getChatId(currentUser.uid, selectedUser.id);

    const q = query(
      collection(db, "chats", chatId, "messages"),
      orderBy("createdAt")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, [selectedUser]);

  // 🗑 Delete Message
  const deleteMessage = async (id) => {
    const chatId = getChatId(currentUser.uid, selectedUser.id);
    await deleteDoc(doc(db, "chats", chatId, "messages", id));
  };

  // 🔽 Auto Scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 🔴 Logout
  const handleLogout = async () => {
    await updateDoc(doc(db, "users", currentUser.uid), {
      online: false,
      lastSeen: serverTimestamp()
    });
    await signOut(auth);
  };

  return (
    <div
      className="flex h-screen flex-col md:flex-row"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1529257414771-1960a00f6d2b')",
        backgroundSize: "cover"
      }}
    >
      {/* Sidebar */}
      <div className="w-full md:w-1/4 bg-white border-r overflow-y-auto">
        <div className="p-4 bg-[#075E54] text-white font-semibold">
          Chats
        </div>

        {users.map((user) => (
          <div
            key={user.id}
            onClick={() => setSelectedUser(user)}
            className="p-4 border-b cursor-pointer hover:bg-gray-100 flex items-center gap-3"
          >
            <img
              src={user.photoURL}
              className="w-10 h-10 rounded-full object-cover"
            />
            <span>{user.email}</span>
          </div>
        ))}
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white/80 backdrop-blur-sm">

        {/* Header */}
        <div className="p-4 bg-[#075E54] text-white flex justify-between">
          {selectedUser ? selectedUser.email : "Select Chat"}
          <button onClick={handleLogout}>Logout</button>
        </div>

        {/* Search */}
        {selectedUser && (
          <input
            type="text"
            placeholder="Search..."
            className="p-2 border"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
          {messages
            .filter((msg) =>
              msg.text?.toLowerCase().includes(searchTerm.toLowerCase())
            )
            .map((msg) => (
              <div
                key={msg.id}
                className={`max-w-xs p-3 rounded-lg ${
                  msg.senderId === currentUser.uid
                    ? "bg-[#DCF8C6] self-end"
                    : "bg-white self-start"
                }`}
              >
                {msg.text && <p>{msg.text}</p>}
                {msg.audio && <audio controls src={msg.audio}></audio>}

                {msg.senderId === currentUser.uid && (
                  <button
                    onClick={() => deleteMessage(msg.id)}
                    className="text-red-500 text-xs"
                  >
                    Delete
                  </button>
                )}

                {msg.createdAt && (
                  <div className="text-xs text-gray-500 text-right">
                    {format(msg.createdAt.toDate(), "p")}
                  </div>
                )}
              </div>
            ))}

          <div ref={bottomRef}></div>
        </div>

        {/* Emoji Picker */}
        {showEmoji && (
          <div className="absolute bottom-24">
            <EmojiPicker
              onEmojiClick={(emoji) =>
                setMessage((prev) => prev + emoji.emoji)
              }
            />
          </div>
        )}

        {/* Input */}
        {selectedUser && (
          <div className="p-3 bg-gray-200 flex items-center gap-2">
            <button onClick={() => setShowEmoji(!showEmoji)}>😊</button>

            <input
              className="flex-1 p-2 rounded-full"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type message"
            />

            <button onClick={recording ? stopRecording : startRecording}>
              🎤
            </button>

            <button
              onClick={sendMessage}
              className="bg-[#25D366] text-white px-4 py-2 rounded-full"
            >
              Send
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/config";
import { db } from "../firebase/config";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Please enter email and password");
      return;
    }

    try {
      setLoading(true);

      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      const user = userCredential.user;

      // ✅ Create or update user document safely
      await setDoc(
        doc(db, "users", user.uid),
        {
          email: user.email,
          online: true,
          lastSeen: serverTimestamp(),
        },
        { merge: true }
      );

      navigate("/chat");
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">

      {/* LEFT SIDE IMAGE + DESCRIPTION */}
      <div className="w-1/2 relative hidden md:block">
        <img
          src="https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg"
          alt="Chat discussion"
          className="w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-black bg-opacity-60 flex flex-col items-center justify-center text-center px-8">
          <h1 className="text-white text-4xl font-bold mb-4">
            FriendChat 💬
          </h1>

          <p className="text-gray-200 text-lg max-w-md mb-6">
            A real-time private messaging platform built with React and Firebase.
            Chat instantly with friends, send voice messages, share emojis,
            and stay connected anytime.
          </p>

          <div className="text-gray-300 text-sm space-y-2">
            <p>✔ Real-time Private Chat</p>
            <p>✔ Online & Last Seen Status</p>
            <p>✔ Voice Messages & Emojis</p>
            <p>✔ WhatsApp-Style Interface</p>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE LOGIN */}
      <div className="w-full md:w-1/2 bg-[#075E54] flex items-center justify-center text-white">
        <div className="bg-white text-black p-8 rounded-2xl w-96 shadow-xl">

          <h2 className="text-2xl font-bold mb-2 text-center text-[#075E54]">
            Welcome Back 👋
          </h2>

          <p className="text-center text-gray-500 mb-6 text-sm">
            Sign in to continue your conversations
          </p>

          <form onSubmit={handleLogin} className="flex flex-col gap-4">

            <input
              type="email"
              placeholder="Email"
              className="p-3 rounded border outline-none focus:ring-2 focus:ring-[#25D366]"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              placeholder="Password"
              className="p-3 rounded border outline-none focus:ring-2 focus:ring-[#25D366]"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button
              type="submit"
              disabled={loading}
              className="bg-[#25D366] hover:bg-green-600 text-white p-3 rounded-lg font-semibold transition"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm">
            Don't have an account?{" "}
            <Link to="/signup" className="text-[#075E54] font-semibold">
              Signup
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}
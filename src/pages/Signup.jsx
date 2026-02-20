import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/config";
import { db } from "../firebase/config";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useNavigate, Link } from "react-router-dom";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const storage = getStorage();

  const handleSignup = async (e) => {
    e.preventDefault();

    if (!file) {
      alert("Please upload a profile picture");
      return;
    }

    try {
      setLoading(true);

      // 🔹 Create user
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      const user = userCredential.user;

      // 🔹 Upload profile image to Storage
      const storageRef = ref(storage, `profiles/${user.uid}`);
      await uploadBytes(storageRef, file);

      const photoURL = await getDownloadURL(storageRef);

      // 🔹 Save user data in Firestore
      await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        photoURL,
        online: true,
        lastSeen: serverTimestamp(),
        createdAt: serverTimestamp()
      });

      navigate("/chat");

    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-[#075E54] flex items-center justify-center">
      <form
        onSubmit={handleSignup}
        className="bg-white p-8 rounded-xl w-96 shadow-lg"
      >
        <h2 className="text-2xl mb-6 text-center font-semibold text-[#075E54]">
          Create Account
        </h2>

        {/* Profile Picture Upload */}
        <input
          type="file"
          accept="image/*"
          className="w-full mb-4"
          onChange={(e) => setFile(e.target.files[0])}
        />

        <input
          type="email"
          placeholder="Email"
          className="w-full p-3 border rounded mb-4 outline-none focus:ring-2 focus:ring-[#25D366]"
          required
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full p-3 border rounded mb-4 outline-none focus:ring-2 focus:ring-[#25D366]"
          required
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          disabled={loading}
          className="w-full bg-[#25D366] text-white p-3 rounded-lg font-semibold hover:bg-green-600 transition"
        >
          {loading ? "Creating..." : "Signup"}
        </button>

        <p className="text-sm mt-4 text-center">
          Already have account?{" "}
          <Link to="/" className="text-[#075E54] font-medium">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
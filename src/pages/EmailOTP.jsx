import { useState, useEffect } from "react";
import { auth } from "../firebase/config";
import {
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
} from "firebase/auth";
import { useNavigate } from "react-router-dom";

export default function EmailOTP() {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  const actionCodeSettings = {
    url: "http://localhost:5173/email-otp",
    handleCodeInApp: true,
  };

  // Send login link
  const sendLink = async () => {
    try {
      await sendSignInLinkToEmail(auth, email, actionCodeSettings);
      localStorage.setItem("emailForSignIn", email);
      alert("Login link sent to your email!");
    } catch (error) {
      alert(error.message);
    }
  };

  // Auto login when link clicked
  useEffect(() => {
    if (isSignInWithEmailLink(auth, window.location.href)) {
      const storedEmail = localStorage.getItem("emailForSignIn");

      if (storedEmail) {
        signInWithEmailLink(auth, storedEmail, window.location.href)
          .then(() => {
            localStorage.removeItem("emailForSignIn");
            navigate("/chat");
          })
          .catch((err) => alert(err.message));
      }
    }
  }, [navigate]);

  return (
    <div className="h-screen bg-gray-900 flex items-center justify-center">
      <div className="bg-white p-6 rounded w-80">
        <h2 className="text-xl mb-4 text-center">
          Email OTP Login
        </h2>

        <input
          type="email"
          placeholder="Enter email"
          className="w-full p-2 border mb-3"
          onChange={(e) => setEmail(e.target.value)}
        />

        <button
          onClick={sendLink}
          className="w-full bg-blue-500 text-white p-2 rounded"
        >
          Send Login Link
        </button>
      </div>
    </div>
  );
}

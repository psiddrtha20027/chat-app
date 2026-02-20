import { Link } from "react-router-dom";

export default function Auth() {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">

      <div className="bg-gray-800 p-10 rounded-xl w-96 shadow-lg">

        <h2 className="text-2xl font-bold text-center mb-8">
          🔐 Join FriendChat
        </h2>

        <div className="flex flex-col gap-4">

          <Link
            to="/login"
            className="bg-blue-600 hover:bg-blue-700 p-3 rounded text-center"
          >
            Login with Email
          </Link>

          <Link
            to="/signup"
            className="bg-green-600 hover:bg-green-700 p-3 rounded text-center"
          >
            Create Account
          </Link>

          <Link
            to="/phone-login"
            className="bg-purple-600 hover:bg-purple-700 p-3 rounded text-center"
          >
            Login with Phone
          </Link>

        </div>

      </div>
    </div>
  );
}

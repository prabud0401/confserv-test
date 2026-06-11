import { Link } from 'react-router-dom';

export default function LoginFailedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white shadow rounded-lg p-8 text-center">
        <h1 className="text-xl font-semibold text-gray-800 mb-2">Access denied</h1>
        <p className="text-gray-600 text-sm mb-6">
          Your account is not authorized for Conference Services, or sign-in was cancelled.
        </p>
        <Link to="/" className="text-[#32373F] font-medium underline">
          Back to Login
        </Link>
      </div>
    </div>
  );
}

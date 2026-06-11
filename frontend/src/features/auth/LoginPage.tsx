import axios from 'axios';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { HighgateLogo } from '@/assets/HighgateLogo';
import { getApiBaseAbsolute, getApiRequestBase } from '@/lib/constants';
import { isAuthenticated, setAuthTokens, getAuthToken } from '@/lib/auth';
import { resolvePostLoginPath } from '@/lib/portalWorkspace';
import { setUser, type LoggedInUser } from '@/store/userSlice';

const MS_LOGO =
  'https://learn.microsoft.com/en-us/azure/active-directory/develop/media/howto-add-branding-in-apps/ms-symbollockup_mssymbol_19.png';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const handleSSO = () => {
    const params = new URLSearchParams(location.search);
    const redirectTo = params.get('redirectTo');
    if (redirectTo) {
      localStorage.setItem('redirectAfterLogin', redirectTo);
    }
    const frontendUrl = `${window.location.origin}/post-auth`;
    const base = getApiBaseAbsolute();
    window.location.href = `${base}/auth/login/?frontend_url=${encodeURIComponent(frontendUrl)}`;
  };

  useEffect(() => {
    if (!isAuthenticated()) return;
    const token = getAuthToken();
    const stored = localStorage.getItem('redirectAfterLogin');
    if (stored && stored !== '/confserv') {
      localStorage.removeItem('redirectAfterLogin');
      navigate(stored, { replace: true });
      return;
    }
    axios
      .get<LoggedInUser>(`${getApiRequestBase()}/user/get-logged-in-user`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      .then(({ data }) => {
        dispatch(setUser(data));
        localStorage.removeItem('redirectAfterLogin');
        navigate(resolvePostLoginPath(data), { replace: true });
      })
      .catch(() => navigate('/confserv', { replace: true }));
  }, [navigate, location, dispatch]);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const { data } = await axios.post(`${getApiRequestBase()}/user/login-password`, {
        email: email.trim(),
        password,
      });
      const access = data.access as string;
      const refresh = (data.refresh as string) || access;
      if (!access) {
        setLoginError('Login failed. Please try again.');
        return;
      }
      setAuthTokens(access, refresh);
      navigate('/post-auth', { replace: true });
    } catch (err: unknown) {
      const ax = axios.isAxiosError(err);
      const d = ax ? err.response?.data?.detail : undefined;
      const msg =
        typeof d === 'string'
          ? d
          : Array.isArray(d)
            ? d.map((x: { msg?: string }) => x?.msg || x).join(' ')
            : 'Invalid email or password.';
      setLoginError(msg || 'Invalid email or password.');
    } finally {
      setLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 flex flex-col lg:flex-row">
        <div className="flex items-center justify-center bg-[#32373F] py-6 lg:hidden">
          <HighgateLogo className="w-20 h-20 sm:w-24 sm:h-24" color="#ffffff" />
        </div>

        <div className="hidden lg:flex bg-[#32373F] items-center justify-center p-10 lg:w-2/5 rounded-r-[140px] relative">
          <div className="flex flex-col items-center">
            <HighgateLogo className="w-32 h-32 xl:w-40 xl:h-40" color="#ffffff" />
          </div>
          <div className="absolute bottom-10 left-0 right-0 text-center">
            <p className="text-white text-sm">
              Powered by <span className="font-semibold">Blue Ocean Strategic Partners</span>
            </p>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center bg-white px-4 sm:px-6 py-10">
          <div className="w-full max-w-md space-y-6">
            <div className="text-center">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#32373F] mb-2">Welcome</h2>
              <p className="text-sm sm:text-base text-gray-600">Login to Conference Services</p>
            </div>

            <button
              type="button"
              onClick={handleSSO}
              className="flex items-center justify-center gap-3 border border-gray-300 w-full py-2.5 rounded-lg hover:bg-gray-100 transition text-[#32373F] font-medium shadow-sm"
            >
              <img src={MS_LOGO} alt="" className="w-6 h-6" width={24} height={24} />
              <span>Sign in with Microsoft</span>
            </button>

            <div className="text-center text-sm text-gray-400 font-semibold">OR</div>

            {loginError && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                {loginError}
              </div>
            )}

            <form className="space-y-4" onSubmit={handlePasswordLogin}>
              <input
                type="email"
                placeholder="Your username or email *"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#32373F] text-sm"
              />
              <input
                type="password"
                placeholder="Your password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#32373F] text-sm"
              />

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full bg-[#32373F] hover:bg-gray-800 disabled:opacity-60 text-white py-2.5 rounded-lg font-medium transition mt-2"
              >
                {loggingIn ? 'Signing in…' : 'LOGIN'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

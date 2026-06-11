import axios from 'axios';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { getApiRequestBase } from '@/lib/constants';
import { getAuthToken, setAuthTokens } from '@/lib/auth';
import { resolvePostLoginPath } from '@/lib/portalWorkspace';
import { setUser, type LoggedInUser } from '@/store/userSlice';

export default function PostAuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const urlAccess = params.get('access') || params.get('token');

    if (urlAccess) {
      const urlRefresh = params.get('refresh') || urlAccess;
      setAuthTokens(urlAccess, urlRefresh);
      navigate('/post-auth', { replace: true });
      return;
    }

    const access = getAuthToken();
    const refresh = localStorage.getItem('refresh_token');

    if (!access) {
      navigate('/', { replace: true });
      return;
    }

    if (refresh) setAuthTokens(access, refresh);
    axios.defaults.headers.common.Authorization = `Bearer ${access}`;

    axios
      .get<LoggedInUser>(`${getApiRequestBase()}/user/get-logged-in-user`, {
        headers: { Authorization: `Bearer ${access}` },
      })
      .then(({ data }) => {
        dispatch(setUser(data));
        const stored = localStorage.getItem('redirectAfterLogin');
        localStorage.removeItem('redirectAfterLogin');
        const redirectTo = stored && stored !== '/confserv' ? stored : resolvePostLoginPath(data);
        navigate(redirectTo, { replace: true });
      })
      .catch(() => {
        navigate('/', { replace: true });
      });
  }, [location.search, navigate, dispatch]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-center">
        <div className="animate-spin h-10 w-10 border-2 border-gray-300 border-t-[#32373F] rounded-full mx-auto mb-4" />
        <p className="text-gray-600 text-lg font-medium">Authenticating…</p>
      </div>
    </div>
  );
}

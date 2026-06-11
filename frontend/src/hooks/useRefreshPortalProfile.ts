import { useCallback } from 'react';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { getApiRequestBase } from '@/lib/constants';
import { getAuthToken } from '@/lib/auth';
import { setUser, type LoggedInUser } from '@/store/userSlice';

/** Reload portal profile (properties, portfolio_wide) after access changes. */
export function useRefreshPortalProfile() {
  const dispatch = useDispatch();

  return useCallback(async () => {
    const token = getAuthToken();
    if (!token) return;
    const { data } = await axios.get<LoggedInUser>(`${getApiRequestBase()}/user/get-logged-in-user`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    dispatch(setUser(data));
  }, [dispatch]);
}

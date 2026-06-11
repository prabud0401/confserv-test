import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export type UserPropertyBrief = { id: number; name: string };

export type LoggedInUser = {
  id: number;
  portal_user_access_id?: number;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  portal_role?: string | null;
  portal_role_id?: number | null;
  landing_permission_key?: string | null;
  url_prefix?: string | null;
  permission_keys?: string[];
  is_active: boolean;
  portfolio_wide?: boolean;
  receive_emails?: boolean;
  properties?: UserPropertyBrief[];
};

const userSlice = createSlice({
  name: 'user',
  initialState: { profile: null as LoggedInUser | null },
  reducers: {
    setUser: (state, action: PayloadAction<LoggedInUser | null>) => {
      state.profile = action.payload;
    },
  },
});

export const { setUser } = userSlice.actions;
export default userSlice.reducer;

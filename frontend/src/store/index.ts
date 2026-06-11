import { configureStore } from '@reduxjs/toolkit';
import { portalApi } from '../services/api';
import { internalApi } from '../services/internalApi';
import { ddlTablesApi } from '../services/ddlTablesApi';
import { bookingEventsApi } from '../services/bookingEventsApi';
import { tableViewsApi } from '../services/tableViewsApi';
import userReducer from './userSlice';

export const store = configureStore({
  reducer: {
    user: userReducer,
    [portalApi.reducerPath]: portalApi.reducer,
    [internalApi.reducerPath]: internalApi.reducer,
    [ddlTablesApi.reducerPath]: ddlTablesApi.reducer,
    [bookingEventsApi.reducerPath]: bookingEventsApi.reducer,
    [tableViewsApi.reducerPath]: tableViewsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      portalApi.middleware,
      internalApi.middleware,
      ddlTablesApi.middleware,
      bookingEventsApi.middleware,
      tableViewsApi.middleware,
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

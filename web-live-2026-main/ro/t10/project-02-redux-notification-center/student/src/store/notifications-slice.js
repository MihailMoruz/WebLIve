import {
  createAsyncThunk,
  createEntityAdapter,
  createSelector,
  createSlice,
} from "@reduxjs/toolkit";

export const notificationsAdapter = createEntityAdapter({
  selectId: (notification) => String(notification.id),
  sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt),
});

const initialState = notificationsAdapter.getInitialState({
  refreshStatus: "idle",
  refreshError: null,
  refreshRequestId: null,
  markById: {},
});

const DEFAULT_REFRESH_ERROR = "Notificările nu au putut fi reîmprospătate";
const DEFAULT_MARK_ERROR = "Notificarea nu a putut fi marcată drept citită";
const DEFAULT_MARK_STATUS = Object.freeze({ status: "idle", error: null });

export const refreshNotifications = createAsyncThunk(
  "notifications/refresh",
  async (_, { extra, rejectWithValue }) => {
    try {
      return await extra.notificationsApi.list();
    } catch {
      return rejectWithValue(DEFAULT_REFRESH_ERROR);
    }
  }
);

export const markNotificationRead = createAsyncThunk(
  "notifications/markRead",
  async (id, { extra, rejectWithValue }) => {
    try {
      return await extra.notificationsApi.markRead(id);
    } catch {
      return rejectWithValue(DEFAULT_MARK_ERROR);
    }
  }
);

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    reset: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(refreshNotifications.pending, (state, action) => {
        state.refreshStatus = "loading";
        state.refreshError = null;
        state.refreshRequestId = action.meta.requestId;
      })
      .addCase(refreshNotifications.fulfilled, (state, action) => {
        if (state.refreshRequestId !== action.meta.requestId) {
          return;
        }
        state.refreshStatus = "succeeded";
        state.refreshError = null;
        notificationsAdapter.setAll(state, action.payload);
      })
      .addCase(refreshNotifications.rejected, (state, action) => {
        if (state.refreshRequestId !== action.meta.requestId) {
          return;
        }
        state.refreshStatus = "failed";
        state.refreshError = action.payload ?? DEFAULT_REFRESH_ERROR;
      })
      .addCase(markNotificationRead.pending, (state, action) => {
        state.markById[action.meta.arg] = { status: "loading", error: null };
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        state.markById[action.meta.arg] = { status: "succeeded", error: null };
        notificationsAdapter.upsertOne(state, action.payload);
      })
      .addCase(markNotificationRead.rejected, (state, action) => {
        state.markById[action.meta.arg] = {
          status: "failed",
          error: action.payload ?? DEFAULT_MARK_ERROR,
        };
      });
  },
});

export const { reset: resetNotifications } = notificationsSlice.actions;
export const notificationsReducer = notificationsSlice.reducer;

const selectSliceState = (state) => state?.notifications ?? initialState;
const adapterSelectors = notificationsAdapter.getSelectors(selectSliceState);

export const selectNotifications = adapterSelectors.selectAll;

export const selectNotificationById = (state, id) =>
  adapterSelectors.selectById(state, id);

export const selectUnreadCount = createSelector(
  [selectNotifications],
  (notifications) => notifications.filter((item) => !item.read).length
);

export const selectRefreshStatus = (state) =>
  selectSliceState(state).refreshStatus;

export const selectRefreshError = (state) =>
  selectSliceState(state).refreshError;

export const selectMarkStatus = (state, id) =>
  selectSliceState(state).markById[id] ?? DEFAULT_MARK_STATUS;

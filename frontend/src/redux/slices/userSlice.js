import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

const API_URL = '/api/users/'

// Update user profile
export const updateProfile = createAsyncThunk(
  'users/updateProfile',
  async (profileData, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.put(API_URL + 'profile', profileData, config)
      return response.data
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString()
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Update profile picture
export const updateProfilePicture = createAsyncThunk(
  'users/updateProfilePicture',
  async (imageData, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.put(API_URL + 'profile-picture', imageData, config)
      return response.data
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString()
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Update bookshop profile
export const updateBookshopProfile = createAsyncThunk(
  'users/updateBookshopProfile',
  async (profileData, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.put(API_URL + 'bookshop-profile', profileData, config)
      return response.data
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString()
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Get user dashboard
export const getUserDashboard = createAsyncThunk(
  'users/getUserDashboard',
  async (_, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.get(API_URL + 'dashboard', config)
      return response.data
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString()
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Get bookshop dashboard
export const getBookshopDashboard = createAsyncThunk(
  'users/getBookshopDashboard',
  async (_, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.get(API_URL + 'bookshop-dashboard', config)
      return response.data
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString()
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Update reading history
export const updateReadingHistory = createAsyncThunk(
  'users/updateReadingHistory',
  async (historyData, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.put(API_URL + 'reading-history', historyData, config)
      return response.data
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString()
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Get notifications
export const getNotifications = createAsyncThunk(
  'users/getNotifications',
  async (_, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.get(API_URL + 'notifications', config)
      return response.data
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString()
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Mark notification as read
export const markNotificationAsRead = createAsyncThunk(
  'users/markNotificationAsRead',
  async (id, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      await axios.put(API_URL + `notifications/${id}/read`, {}, config)
      return id
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString()
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Mark all notifications as read
export const markAllNotificationsAsRead = createAsyncThunk(
  'users/markAllNotificationsAsRead',
  async (_, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      await axios.put(API_URL + 'notifications/read-all', {}, config)
      return true
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString()
      return thunkAPI.rejectWithValue(message)
    }
  }
)

const initialState = {
  user: null,
  dashboard: null,
  bookshopDashboard: null,
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  isSuccess: false,
  isError: false,
  message: '',
}

export const userSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false
      state.isSuccess = false
      state.isError = false
      state.message = ''
    },
    clearDashboard: (state) => {
      state.dashboard = null
      state.bookshopDashboard = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateProfile.pending, (state) => {
        state.isLoading = true
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.user = action.payload
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(updateProfilePicture.pending, (state) => {
        state.isLoading = true
      })
      .addCase(updateProfilePicture.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        if (state.user) {
          state.user.profilePicture = action.payload.profilePicture
        }
      })
      .addCase(updateProfilePicture.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(updateBookshopProfile.pending, (state) => {
        state.isLoading = true
      })
      .addCase(updateBookshopProfile.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.user = action.payload
      })
      .addCase(updateBookshopProfile.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(getUserDashboard.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getUserDashboard.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.dashboard = action.payload
        state.user = action.payload.user
      })
      .addCase(getUserDashboard.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(getBookshopDashboard.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getBookshopDashboard.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.bookshopDashboard = action.payload
        state.user = action.payload.user
      })
      .addCase(getBookshopDashboard.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(updateReadingHistory.pending, (state) => {
        state.isLoading = true
      })
      .addCase(updateReadingHistory.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        if (state.dashboard) {
          state.dashboard.user.readingHistory = action.payload
        }
      })
      .addCase(updateReadingHistory.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(getNotifications.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getNotifications.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.notifications = action.payload
        state.unreadCount = action.payload.filter(n => !n.isRead).length
      })
      .addCase(getNotifications.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(markNotificationAsRead.pending, (state) => {
        state.isLoading = true
      })
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        const notification = state.notifications.find(n => n._id === action.payload)
        if (notification) {
          notification.isRead = true
          state.unreadCount = Math.max(0, state.unreadCount - 1)
        }
      })
      .addCase(markNotificationAsRead.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(markAllNotificationsAsRead.pending, (state) => {
        state.isLoading = true
      })
      .addCase(markAllNotificationsAsRead.fulfilled, (state) => {
        state.isLoading = false
        state.isSuccess = true
        state.notifications.forEach(notification => {
          notification.isRead = true
        })
        state.unreadCount = 0
      })
      .addCase(markAllNotificationsAsRead.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
  },
})

export const { reset, clearDashboard } = userSlice.actions
export default userSlice.reducer
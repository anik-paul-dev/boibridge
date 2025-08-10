import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

const API_URL = '/api/bookclubs/'

// Get all book clubs
export const getBookClubs = createAsyncThunk(
  'bookClubs/getAll',
  async (params, thunkAPI) => {
    try {
      const response = await axios.get(API_URL, { params })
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

// Get single book club
export const getBookClub = createAsyncThunk(
  'bookClubs/getSingle',
  async (id, thunkAPI) => {
    try {
      const response = await axios.get(API_URL + id)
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

// Create book club
export const createBookClub = createAsyncThunk(
  'bookClubs/create',
  async (clubData, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.post(API_URL, clubData, config)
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

// Update book club
export const updateBookClub = createAsyncThunk(
  'bookClubs/update',
  async ({ id, clubData }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.put(API_URL + id, clubData, config)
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

// Delete book club
export const deleteBookClub = createAsyncThunk(
  'bookClubs/delete',
  async (id, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      await axios.delete(API_URL + id, config)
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

// Join book club
export const joinBookClub = createAsyncThunk(
  'bookClubs/join',
  async (id, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.post(API_URL + `${id}/join`, {}, config)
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

// Leave book club
export const leaveBookClub = createAsyncThunk(
  'bookClubs/leave',
  async (id, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.post(API_URL + `${id}/leave`, {}, config)
      return { id, data: response.data }
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString()
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Update member role
export const updateMemberRole = createAsyncThunk(
  'bookClubs/updateMemberRole',
  async ({ id, userId, role }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.put(API_URL + `${id}/members/${userId}/role`, { role }, config)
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

// Set current book
export const setCurrentBook = createAsyncThunk(
  'bookClubs/setCurrentBook',
  async ({ id, bookId }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.post(API_URL + `${id}/current-book`, { bookId }, config)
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

// Add to reading schedule
export const addToReadingSchedule = createAsyncThunk(
  'bookClubs/addToReadingSchedule',
  async ({ id, scheduleData }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.post(API_URL + `${id}/reading-schedule`, scheduleData, config)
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

// Create meeting
export const createMeeting = createAsyncThunk(
  'bookClubs/createMeeting',
  async ({ id, meetingData }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.post(API_URL + `${id}/meetings`, meetingData, config)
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

const initialState = {
  bookClubs: [],
  bookClub: null,
  isLoading: false,
  isSuccess: false,
  isError: false,
  message: '',
  pagination: {
    total: 0,
    page: 1,
    pages: 1,
  },
}

export const bookClubSlice = createSlice({
  name: 'bookClubs',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false
      state.isSuccess = false
      state.isError = false
      state.message = ''
    },
    clearBookClub: (state) => {
      state.bookClub = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getBookClubs.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getBookClubs.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.bookClubs = action.payload.bookClubs
        state.pagination = action.payload.pagination
      })
      .addCase(getBookClubs.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(getBookClub.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getBookClub.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.bookClub = action.payload
      })
      .addCase(getBookClub.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(createBookClub.pending, (state) => {
        state.isLoading = true
      })
      .addCase(createBookClub.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.bookClubs.unshift(action.payload)
      })
      .addCase(createBookClub.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(updateBookClub.pending, (state) => {
        state.isLoading = true
      })
      .addCase(updateBookClub.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.bookClubs = state.bookClubs.map((club) =>
          club._id === action.payload._id ? action.payload : club
        )
        if (state.bookClub && state.bookClub._id === action.payload._id) {
          state.bookClub = action.payload
        }
      })
      .addCase(updateBookClub.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(deleteBookClub.pending, (state) => {
        state.isLoading = true
      })
      .addCase(deleteBookClub.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.bookClubs = state.bookClubs.filter((club) => club._id !== action.payload)
        if (state.bookClub && state.bookClub._id === action.payload) {
          state.bookClub = null
        }
      })
      .addCase(deleteBookClub.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(joinBookClub.pending, (state) => {
        state.isLoading = true
      })
      .addCase(joinBookClub.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.bookClubs = state.bookClubs.map((club) =>
          club._id === action.payload._id ? action.payload : club
        )
        if (state.bookClub && state.bookClub._id === action.payload._id) {
          state.bookClub = action.payload
        }
      })
      .addCase(joinBookClub.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(leaveBookClub.pending, (state) => {
        state.isLoading = true
      })
      .addCase(leaveBookClub.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.bookClubs = state.bookClubs.map((club) =>
          club._id === action.id ? action.data : club
        )
        if (state.bookClub && state.bookClub._id === action.id) {
          state.bookClub = action.data
        }
      })
      .addCase(leaveBookClub.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(updateMemberRole.pending, (state) => {
        state.isLoading = true
      })
      .addCase(updateMemberRole.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.bookClubs = state.bookClubs.map((club) =>
          club._id === action.payload._id ? action.payload : club
        )
        if (state.bookClub && state.bookClub._id === action.payload._id) {
          state.bookClub = action.payload
        }
      })
      .addCase(updateMemberRole.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(setCurrentBook.pending, (state) => {
        state.isLoading = true
      })
      .addCase(setCurrentBook.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.bookClubs = state.bookClubs.map((club) =>
          club._id === action.payload._id ? action.payload : club
        )
        if (state.bookClub && state.bookClub._id === action.payload._id) {
          state.bookClub = action.payload
        }
      })
      .addCase(setCurrentBook.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(addToReadingSchedule.pending, (state) => {
        state.isLoading = true
      })
      .addCase(addToReadingSchedule.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.bookClubs = state.bookClubs.map((club) =>
          club._id === action.payload._id ? action.payload : club
        )
        if (state.bookClub && state.bookClub._id === action.payload._id) {
          state.bookClub = action.payload
        }
      })
      .addCase(addToReadingSchedule.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(createMeeting.pending, (state) => {
        state.isLoading = true
      })
      .addCase(createMeeting.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.bookClubs = state.bookClubs.map((club) =>
          club._id === action.payload._id ? action.payload : club
        )
        if (state.bookClub && state.bookClub._id === action.payload._id) {
          state.bookClub = action.payload
        }
      })
      .addCase(createMeeting.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
  },
})

export const { reset, clearBookClub } = bookClubSlice.actions
export default bookClubSlice.reducer
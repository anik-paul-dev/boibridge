import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

const API_URL = '/api/reviews/'

// Get reviews for a book
export const getBookReviews = createAsyncThunk(
  'reviews/getBookReviews',
  async (bookId, thunkAPI) => {
    try {
      const response = await axios.get(API_URL + `book/${bookId}`)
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

// Get reviews by a user
export const getUserReviews = createAsyncThunk(
  'reviews/getUserReviews',
  async (userId, thunkAPI) => {
    try {
      const response = await axios.get(API_URL + `user/${userId}`)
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

// Create review
export const createReview = createAsyncThunk(
  'reviews/create',
  async (reviewData, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.post(API_URL, reviewData, config)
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

// Update review
export const updateReview = createAsyncThunk(
  'reviews/update',
  async ({ id, reviewData }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.put(API_URL + id, reviewData, config)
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

// Delete review
export const deleteReview = createAsyncThunk(
  'reviews/delete',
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

// Like review
export const likeReview = createAsyncThunk(
  'reviews/like',
  async (id, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.post(API_URL + `${id}/like`, {}, config)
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

// Add comment to review
export const addComment = createAsyncThunk(
  'reviews/addComment',
  async ({ id, commentData }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.post(API_URL + `${id}/comment`, commentData, config)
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
  reviews: [],
  review: null,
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

export const reviewSlice = createSlice({
  name: 'reviews',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false
      state.isSuccess = false
      state.isError = false
      state.message = ''
    },
    clearReviews: (state) => {
      state.reviews = []
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getBookReviews.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getBookReviews.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.reviews = action.payload.reviews
        state.pagination = action.payload.pagination
      })
      .addCase(getBookReviews.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(getUserReviews.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getUserReviews.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.reviews = action.payload.reviews
        state.pagination = action.payload.pagination
      })
      .addCase(getUserReviews.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(createReview.pending, (state) => {
        state.isLoading = true
      })
      .addCase(createReview.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.reviews.unshift(action.payload)
      })
      .addCase(createReview.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(updateReview.pending, (state) => {
        state.isLoading = true
      })
      .addCase(updateReview.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.reviews = state.reviews.map((review) =>
          review._id === action.payload._id ? action.payload : review
        )
        if (state.review && state.review._id === action.payload._id) {
          state.review = action.payload
        }
      })
      .addCase(updateReview.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(deleteReview.pending, (state) => {
        state.isLoading = true
      })
      .addCase(deleteReview.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.reviews = state.reviews.filter((review) => review._id !== action.payload)
        if (state.review && state.review._id === action.payload) {
          state.review = null
        }
      })
      .addCase(deleteReview.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(likeReview.pending, (state) => {
        state.isLoading = true
      })
      .addCase(likeReview.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.reviews = state.reviews.map((review) =>
          review._id === action.payload._id ? action.payload : review
        )
        if (state.review && state.review._id === action.payload._id) {
          state.review = action.payload
        }
      })
      .addCase(likeReview.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(addComment.pending, (state) => {
        state.isLoading = true
      })
      .addCase(addComment.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.reviews = state.reviews.map((review) =>
          review._id === action.payload._id ? action.payload : review
        )
        if (state.review && state.review._id === action.payload._id) {
          state.review = action.payload
        }
      })
      .addCase(addComment.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
  },
})

export const { reset, clearReviews } = reviewSlice.actions
export default reviewSlice.reducer
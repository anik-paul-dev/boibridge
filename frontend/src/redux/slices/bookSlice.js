import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

const API_URL = '/api/books/'

// Get all books
export const getBooks = createAsyncThunk(
  'books/getAll',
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

// Get single book
export const getBook = createAsyncThunk(
  'books/getSingle',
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

// Create book
export const createBook = createAsyncThunk(
  'books/create',
  async (bookData, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.post(API_URL, bookData, config)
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

// Update book
export const updateBook = createAsyncThunk(
  'books/update',
  async ({ id, bookData }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.put(API_URL + id, bookData, config)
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

// Delete book
export const deleteBook = createAsyncThunk(
  'books/delete',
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

// Get books by user
export const getUserBooks = createAsyncThunk(
  'books/getUserBooks',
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

// Borrow book
export const borrowBook = createAsyncThunk(
  'books/borrow',
  async ({ id, borrowData }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.post(API_URL + `${id}/borrow`, borrowData, config)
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

// Buy book
export const buyBook = createAsyncThunk(
  'books/buy',
  async ({ id, buyData }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.post(API_URL + `${id}/buy`, buyData, config)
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

// Get featured books
export const getFeaturedBooks = createAsyncThunk(
  'books/getFeatured',
  async (_, thunkAPI) => {
    try {
      const response = await axios.get(API_URL + 'featured/list')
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

// Get digital copy
export const getDigitalCopy = createAsyncThunk(
  'books/getDigitalCopy',
  async (id, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.get(API_URL + `digital/${id}`, config)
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
  books: [],
  book: null,
  userBooks: [],
  featuredBooks: [],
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

export const bookSlice = createSlice({
  name: 'books',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false
      state.isSuccess = false
      state.isError = false
      state.message = ''
    },
    clearBook: (state) => {
      state.book = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getBooks.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getBooks.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.books = action.payload.books
        state.pagination = action.payload.pagination
      })
      .addCase(getBooks.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(getBook.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getBook.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.book = action.payload
      })
      .addCase(getBook.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(createBook.pending, (state) => {
        state.isLoading = true
      })
      .addCase(createBook.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.books.unshift(action.payload)
      })
      .addCase(createBook.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(updateBook.pending, (state) => {
        state.isLoading = true
      })
      .addCase(updateBook.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.books = state.books.map((book) =>
          book._id === action.payload._id ? action.payload : book
        )
        state.book = action.payload
      })
      .addCase(updateBook.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(deleteBook.pending, (state) => {
        state.isLoading = true
      })
      .addCase(deleteBook.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.books = state.books.filter((book) => book._id !== action.payload)
        state.userBooks = state.userBooks.filter((book) => book._id !== action.payload)
      })
      .addCase(deleteBook.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(getUserBooks.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getUserBooks.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.userBooks = action.payload.books
      })
      .addCase(getUserBooks.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(borrowBook.pending, (state) => {
        state.isLoading = true
      })
      .addCase(borrowBook.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.message = 'Borrow request sent successfully'
      })
      .addCase(borrowBook.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(buyBook.pending, (state) => {
        state.isLoading = true
      })
      .addCase(buyBook.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.message = 'Purchase request sent successfully'
      })
      .addCase(buyBook.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(getFeaturedBooks.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getFeaturedBooks.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.featuredBooks = action.payload
      })
      .addCase(getFeaturedBooks.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(getDigitalCopy.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getDigitalCopy.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.digitalCopy = action.payload
      })
      .addCase(getDigitalCopy.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
  },
})

export const { reset, clearBook } = bookSlice.actions
export default bookSlice.reducer
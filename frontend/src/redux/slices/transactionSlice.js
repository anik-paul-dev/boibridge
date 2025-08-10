import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

const API_URL = '/api/transactions/'

// Get user transactions
export const getTransactions = createAsyncThunk(
  'transactions/getAll',
  async (params, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.get(API_URL, { params, ...config })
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

// Get single transaction
export const getTransaction = createAsyncThunk(
  'transactions/getSingle',
  async (id, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.get(API_URL + id, config)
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

// Update transaction status
export const updateTransactionStatus = createAsyncThunk(
  'transactions/updateStatus',
  async ({ id, status }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.put(API_URL + `${id}/status`, { status }, config)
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

// Process payment
export const processPayment = createAsyncThunk(
  'transactions/processPayment',
  async (id, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.post(API_URL + `${id}/payment`, {}, config)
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

// Return book
export const returnBook = createAsyncThunk(
  'transactions/returnBook',
  async (id, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.put(API_URL + `${id}/return`, {}, config)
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

// Add review to transaction
export const addTransactionReview = createAsyncThunk(
  'transactions/addReview',
  async ({ id, reviewData }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.post(API_URL + `${id}/review`, reviewData, config)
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
  transactions: [],
  transaction: null,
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

export const transactionSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false
      state.isSuccess = false
      state.isError = false
      state.message = ''
    },
    clearTransaction: (state) => {
      state.transaction = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getTransactions.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getTransactions.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.transactions = action.payload.transactions
        state.pagination = action.payload.pagination
      })
      .addCase(getTransactions.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(getTransaction.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getTransaction.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.transaction = action.payload
      })
      .addCase(getTransaction.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(updateTransactionStatus.pending, (state) => {
        state.isLoading = true
      })
      .addCase(updateTransactionStatus.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.transactions = state.transactions.map((transaction) =>
          transaction._id === action.payload._id ? action.payload : transaction
        )
        if (state.transaction && state.transaction._id === action.payload._id) {
          state.transaction = action.payload
        }
      })
      .addCase(updateTransactionStatus.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(processPayment.pending, (state) => {
        state.isLoading = true
      })
      .addCase(processPayment.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.message = 'Payment processed successfully'
      })
      .addCase(processPayment.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(returnBook.pending, (state) => {
        state.isLoading = true
      })
      .addCase(returnBook.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.transactions = state.transactions.map((transaction) =>
          transaction._id === action.payload._id ? action.payload : transaction
        )
        if (state.transaction && state.transaction._id === action.payload._id) {
          state.transaction = action.payload
        }
      })
      .addCase(returnBook.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(addTransactionReview.pending, (state) => {
        state.isLoading = true
      })
      .addCase(addTransactionReview.fulfilled, (state, action) => {
        state.isLoading = false
        state.isSuccess = true
        state.transactions = state.transactions.map((transaction) =>
          transaction._id === action.payload.transaction._id ? action.payload.transaction : transaction
        )
        if (state.transaction && state.transaction._id === action.payload.transaction._id) {
          state.transaction = action.payload.transaction
        }
      })
      .addCase(addTransactionReview.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
  },
})

export const { reset, clearTransaction } = transactionSlice.actions
export default transactionSlice.reducer
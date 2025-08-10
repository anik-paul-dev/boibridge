import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import bookReducer from './slices/bookSlice'
import userReducer from './slices/userSlice'
import transactionReducer from './slices/transactionSlice'
import bookClubReducer from './slices/bookClubSlice'
import reviewReducer from './slices/reviewSlice'
import notificationReducer from './slices/notificationSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    books: bookReducer,
    users: userReducer,
    transactions: transactionReducer,
    bookClubs: bookClubReducer,
    reviews: reviewReducer,
    notifications: notificationReducer,
  },
})
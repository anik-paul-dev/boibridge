import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

// Components
import Header from './components/Header'
import Footer from './components/Footer'
import PrivateRoute from './components/PrivateRoute'
import AdminRoute from './components/AdminRoute'
import BookshopRoute from './components/BookshopRoute'

// Pages
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import VerifyEmailPage from './pages/VerifyEmailPage'
import BooksPage from './pages/BooksPage'
import BookDetailPage from './pages/BookDetailPage'
import CreateBookPage from './pages/CreateBookPage'
import EditBookPage from './pages/EditBookPage'
import ProfilePage from './pages/ProfilePage'
import DashboardPage from './pages/DashboardPage'
import BookshopDashboardPage from './pages/BookshopDashboardPage'
import TransactionsPage from './pages/TransactionsPage'
import TransactionDetailPage from './pages/TransactionDetailPage'
import BookClubsPage from './pages/BookClubsPage'
import BookClubDetailPage from './pages/BookClubDetailPage'
import CreateBookClubPage from './pages/CreateBookClubPage'
import EditBookClubPage from './pages/EditBookClubPage'
import AdminDashboardPage from './pages/AdminDashboardPage'
import AdminUsersPage from './pages/AdminUsersPage'
import AdminBooksPage from './pages/AdminBooksPage'
import AdminTransactionsPage from './pages/AdminTransactionsPage'
import AdminBookClubsPage from './pages/AdminBookClubsPage'
import AdminReviewsPage from './pages/AdminReviewsPage'
import AdminReportsPage from './pages/AdminReportsPage'
import NotFoundPage from './pages/NotFoundPage'

// Redux actions
import { getCurrentUser } from './redux/slices/authSlice'
import { getNotifications } from './redux/slices/userSlice'

// Toast configuration
toast.configure({
  position: 'top-right',
  autoClose: 5000,
  hideProgressBar: false,
  newestOnTop: true,
  closeOnClick: true,
  rtl: false,
  pauseOnVisibilityChange: true,
  draggable: true,
  pauseOnHover: true,
})

function App() {
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.auth)

  useEffect(() => {
    if (user && user.token) {
      dispatch(getCurrentUser())
      dispatch(getNotifications())
    }
  }, [user, dispatch])

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <main className="flex-grow-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/dashboard" />} />
          <Route path="/register" element={!user ? <RegisterPage /> : <Navigate to="/dashboard" />} />
          <Route path="/forgot-password" element={!user ? <ForgotPasswordPage /> : <Navigate to="/dashboard" />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
          <Route path="/books" element={<BooksPage />} />
          <Route path="/books/:id" element={<BookDetailPage />} />
          <Route path="/create-book" element={<PrivateRoute><CreateBookPage /></PrivateRoute>} />
          <Route path="/edit-book/:id" element={<PrivateRoute><EditBookPage /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
          <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
          <Route path="/bookshop-dashboard" element={<BookshopRoute><BookshopDashboardPage /></BookshopRoute>} />
          <Route path="/transactions" element={<PrivateRoute><TransactionsPage /></PrivateRoute>} />
          <Route path="/transactions/:id" element={<PrivateRoute><TransactionDetailPage /></PrivateRoute>} />
          <Route path="/book-clubs" element={<BookClubsPage />} />
          <Route path="/book-clubs/:id" element={<BookClubDetailPage />} />
          <Route path="/create-book-club" element={<PrivateRoute><CreateBookClubPage /></PrivateRoute>} />
          <Route path="/edit-book-club/:id" element={<PrivateRoute><EditBookClubPage /></PrivateRoute>} />
          <Route path="/admin" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
          <Route path="/admin/users" element={<AdminRoute><AdminUsersPage /></AdminRoute>} />
          <Route path="/admin/books" element={<AdminRoute><AdminBooksPage /></AdminRoute>} />
          <Route path="/admin/transactions" element={<AdminRoute><AdminTransactionsPage /></AdminRoute>} />
          <Route path="/admin/book-clubs" element={<AdminRoute><AdminBookClubsPage /></AdminRoute>} />
          <Route path="/admin/reviews" element={<AdminRoute><AdminReviewsPage /></AdminRoute>} />
          <Route path="/admin/reports" element={<AdminRoute><AdminReportsPage /></AdminRoute>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
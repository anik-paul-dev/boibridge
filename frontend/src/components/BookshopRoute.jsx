import { Navigate, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'

const BookshopRoute = () => {
  const { user } = useSelector((state) => state.auth)

  return user && user.accountType === 'bookshop' ? <Outlet /> : <Navigate to="/login" />
}

export default BookshopRoute
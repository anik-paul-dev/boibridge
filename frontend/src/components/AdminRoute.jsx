import { Navigate, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'

const AdminRoute = () => {
  const { user } = useSelector((state) => state.auth)

  return user && user.accountType === 'admin' ? <Outlet /> : <Navigate to="/login" />
}

export default AdminRoute
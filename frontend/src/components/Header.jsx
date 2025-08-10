import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { FaBook, FaSearch, FaUser, FaBell, FaSignOutAlt, FaStore, FaUsers, FaCog, FaHome } from 'react-icons/fa'
import { logout } from '../redux/slices/authSlice'
import { markAllNotificationsAsRead } from '../redux/slices/userSlice'
import { clearNotifications } from '../redux/slices/notificationSlice'
import io from 'socket.io-client'

const Header = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [socket, setSocket] = useState(null)
  
  const notificationRef = useRef()
  const userMenuRef = useRef()
  
  const { user } = useSelector((state) => state.auth)
  const { notifications, unreadCount } = useSelector((state) => state.users)
  
  const dispatch = useDispatch()
  const navigate = useNavigate()
  
  useEffect(() => {
    // Initialize socket connection
    if (user && user.token) {
      const newSocket = io(process.env.REACT_APP_SERVER_URL || 'http://localhost:5000')
      setSocket(newSocket)
      
      // Join user's personal room
      newSocket.emit('join-room', `user-${user.id}`)
      
      // Listen for notifications
      newSocket.on('notification', (notification) => {
        dispatch({ type: 'notifications/addNotification', payload: notification })
      })
      
      return () => newSocket.close()
    }
  }, [user, dispatch])
  
  useEffect(() => {
    // Close dropdowns when clicking outside
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false)
      }
      
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false)
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])
  
  const handleLogout = () => {
    dispatch(logout())
    dispatch(clearNotifications())
    navigate('/')
    setShowUserMenu(false)
  }
  
  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/books?search=${encodeURIComponent(searchQuery)}`)
      setSearchQuery('')
    }
  }
  
  const handleMarkAllAsRead = () => {
    dispatch(markAllNotificationsAsRead())
  }
  
  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white sticky-top">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center" to="/">
          <FaBook className="me-2 text-primary" />
          <span className="fw-bold">BoiBazaar</span>
        </Link>
        
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className="nav-link d-flex align-items-center" to="/">
                <FaHome className="me-1" />
                Home
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link d-flex align-items-center" to="/books">
                <FaBook className="me-1" />
                Books
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link d-flex align-items-center" to="/book-clubs">
                <FaUsers className="me-1" />
                Book Clubs
              </Link>
            </li>
          </ul>
          
          <form className="d-flex me-3" onSubmit={handleSearch}>
            <div className="input-group">
              <input
                className="form-control"
                type="search"
                placeholder="Search books..."
                aria-label="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button className="btn btn-outline-primary" type="submit">
                <FaSearch />
              </button>
            </div>
          </form>
          
          {user ? (
            <ul className="navbar-nav">
              <li className="nav-item dropdown" ref={notificationRef}>
                <button
                  className="btn btn-link nav-link position-relative p-0 me-2"
                  onClick={() => {
                    setShowNotifications(!showNotifications)
                    setShowUserMenu(false)
                  }}
                >
                  <FaBell />
                  {unreadCount > 0 && (
                    <span className="notification-badge">{unreadCount}</span>
                  )}
                </button>
                
                {showNotifications && (
                  <div className="dropdown-menu dropdown-menu-end show p-0 shadow" style={{ width: '300px', maxHeight: '400px', overflowY: 'auto' }}>
                    <div className="d-flex justify-content-between align-items-center p-3 border-bottom">
                      <h6 className="mb-0">Notifications</h6>
                      {unreadCount > 0 && (
                        <button className="btn btn-sm btn-link p-0" onClick={handleMarkAllAsRead}>
                          Mark all as read
                        </button>
                      )}
                    </div>
                    
                    {notifications.length === 0 ? (
                      <div className="text-center p-4">
                        <p className="mb-0">No notifications</p>
                      </div>
                    ) : (
                      notifications.slice(0, 5).map((notification) => (
                        <Link
                          key={notification._id}
                          className={`dropdown-item d-block p-3 border-bottom ${!notification.isRead ? 'bg-light' : ''}`}
                          to={
                            notification.relatedBook
                              ? `/books/${notification.relatedBook}`
                              : notification.relatedBookClub
                              ? `/book-clubs/${notification.relatedBookClub}`
                              : '/dashboard'
                          }
                          onClick={() => setShowNotifications(false)}
                        >
                          <div className="d-flex">
                            {notification.sender && notification.sender.profilePicture && (
                              <img
                                src={notification.sender.profilePicture}
                                alt={notification.sender.username}
                                className="rounded-circle me-2"
                                width="40"
                                height="40"
                              />
                            )}
                            <div className="flex-grow-1">
                              <div className="d-flex justify-content-between">
                                <h6 className="mb-1">{notification.title}</h6>
                                <small className="text-muted">
                                  {new Date(notification.createdAt).toLocaleDateString()}
                                </small>
                              </div>
                              <p className="mb-0 small">{notification.message}</p>
                            </div>
                          </div>
                        </Link>
                      ))
                    )}
                    
                    <div className="text-center p-2">
                      <Link className="btn btn-sm btn-link" to="/dashboard" onClick={() => setShowNotifications(false)}>
                        View all notifications
                      </Link>
                    </div>
                  </div>
                )}
              </li>
              
              <li className="nav-item dropdown" ref={userMenuRef}>
                <button
                  className="btn btn-link nav-link d-flex align-items-center p-0"
                  onClick={() => {
                    setShowUserMenu(!showUserMenu)
                    setShowNotifications(false)
                  }}
                >
                  {user.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt={user.username}
                      className="rounded-circle me-1"
                      width="30"
                      height="30"
                    />
                  ) : (
                    <FaUser className="me-1" />
                  )}
                  <span>{user.username}</span>
                </button>
                
                {showUserMenu && (
                  <div className="dropdown-menu dropdown-menu-end show">
                    <Link className="dropdown-item" to="/profile" onClick={() => setShowUserMenu(false)}>
                      <FaUser className="me-2" />
                      Profile
                    </Link>
                    <Link className="dropdown-item" to="/dashboard" onClick={() => setShowUserMenu(false)}>
                      <FaHome className="me-2" />
                      Dashboard
                    </Link>
                    {user.accountType === 'bookshop' && (
                      <Link className="dropdown-item" to="/bookshop-dashboard" onClick={() => setShowUserMenu(false)}>
                        <FaStore className="me-2" />
                        Bookshop Dashboard
                      </Link>
                    )}
                    <Link className="dropdown-item" to="/transactions" onClick={() => setShowUserMenu(false)}>
                      <FaBook className="me-2" />
                      My Transactions
                    </Link>
                    <hr className="dropdown-divider" />
                    <button className="dropdown-item" onClick={handleLogout}>
                      <FaSignOutAlt className="me-2" />
                      Logout
                    </button>
                  </div>
                )}
              </li>
            </ul>
          ) : (
            <ul className="navbar-nav">
              <li className="nav-item">
                <Link className="nav-link" to="/login">
                  Login
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/register">
                  Register
                </Link>
              </li>
            </ul>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Header
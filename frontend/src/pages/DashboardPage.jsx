import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Container, Row, Col, Card, Button, Badge, ProgressBar, Tab, Tabs } from 'react-bootstrap'
import { FaBook, FaExchangeAlt, FaHandHoldingUsd, FaUsers, FaBell, FaPlus, FaEye, FaCalendarAlt, FaStar } from 'react-icons/fa'
import { useSelector, useDispatch } from 'react-redux'
import LoadingSpinner from '../components/LoadingSpinner'
import BookCard from '../components/BookCard'
import NotificationItem from '../components/NotificationItem'
import { getUserDashboard } from '../redux/slices/userSlice'
import { clearBook } from '../redux/slices/bookSlice'
import { updateReadingHistory } from '../redux/slices/userSlice'
import { markAllNotificationsAsRead } from '../redux/slices/userSlice'

const DashboardPage = () => {
  const [activeTab, setActiveTab] = useState('overview')
  
  const dispatch = useDispatch()
  const { user, dashboard, notifications, isLoading } = useSelector((state) => state.users)
  const { books } = useSelector((state) => state.books)
  
  useEffect(() => {
    dispatch(getUserDashboard())
    dispatch(clearBook())
  }, [dispatch])
  
  const handleAddToReadingHistory = (action, bookId) => {
    dispatch(updateReadingHistory({ action, bookId }))
  }
  
  const handleMarkAllAsRead = () => {
    dispatch(markAllNotificationsAsRead())
  }
  
  const calculateDaysLeft = (dueDate) => {
    const today = new Date()
    const due = new Date(dueDate)
    const diffTime = due - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }
  
  const getProgressBarVariant = (daysLeft) => {
    if (daysLeft < 3) return 'danger'
    if (daysLeft < 7) return 'warning'
    return 'success'
  }
  
  if (isLoading || !dashboard) {
    return <LoadingSpinner />
  }
  
  const { stats, user: userData } = dashboard
  
  return (
    <Container className="py-4">
      <h1 className="mb-4">Dashboard</h1>
      
      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        className="mb-4"
      >
        <Tab eventKey="overview" title="Overview">
          <Row>
            <Col md={3} className="mb-4">
              <Card className="text-center h-100">
                <Card.Body>
                  <FaBook className="text-primary mb-3" size={32} />
                  <h3>{stats.booksListed}</h3>
                  <p className="text-muted">Books Listed</p>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={3} className="mb-4">
              <Card className="text-center h-100">
                <Card.Body>
                  <FaExchangeAlt className="text-success mb-3" size={32} />
                  <h3>{stats.borrowedBooks}</h3>
                  <p className="text-muted">Borrowed Books</p>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={3} className="mb-4">
              <Card className="text-center h-100">
                <Card.Body>
                  <FaHandHoldingUsd className="text-warning mb-3" size={32} />
                  <h3>{stats.lentBooks}</h3>
                  <p className="text-muted">Lent Books</p>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={3} className="mb-4">
              <Card className="text-center h-100">
                <Card.Body>
                  <FaUsers className="text-info mb-3" size={32} />
                  <h3>{userData.joinedBookClubs.length}</h3>
                  <p className="text-muted">Book Clubs</p>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          
          <Row>
            <Col lg={8} className="mb-4">
              <Card>
                <Card.Header className="d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">Active Borrows</h5>
                  <Badge bg={stats.activeBorrows.length > 0 ? 'warning' : 'success'}>
                    {stats.activeBorrows.length} Active
                  </Badge>
                </Card.Header>
                <Card.Body>
                  {stats.activeBorrows.length === 0 ? (
                    <p className="text-muted text-center py-3">No active borrows</p>
                  ) : (
                    stats.activeBorrows.map((borrow, index) => {
                      const daysLeft = calculateDaysLeft(borrow.dueDate)
                      return (
                        <div key={index} className="mb-4 pb-3 border-bottom">
                          <div className="d-flex align-items-center mb-2">
                            {borrow.book.coverImage ? (
                              <img
                                src={borrow.book.coverImage}
                                alt={borrow.book.title}
                                className="rounded me-3"
                                width="60"
                                height="80"
                                style={{ objectFit: 'cover' }}
                              />
                            ) : (
                              <div
                                className="bg-secondary rounded me-3 d-flex align-items-center justify-content-center"
                                style={{ width: '60px', height: '80px' }}
                              >
                                <FaBook className="text-white" />
                              </div>
                            )}
                            <div className="flex-grow-1">
                              <h6 className="mb-1">{borrow.book.title}</h6>
                              <p className="text-muted mb-1">by {borrow.book.author}</p>
                              <div className="d-flex align-items-center">
                                <FaCalendarAlt className="text-muted me-1" size={14} />
                                <small className="text-muted">
                                  Due: {new Date(borrow.dueDate).toLocaleDateString()}
                                </small>
                                <Badge bg={getProgressBarVariant(daysLeft)} className="ms-2">
                                  {daysLeft > 0 ? `${daysLeft} days left` : 'Overdue'}
                                </Badge>
                              </div>
                            </div>
                            <Button
                              as={Link}
                              to={`/transactions/${borrow._id}`}
                              variant="outline-primary"
                              size="sm"
                            >
                              View Details
                            </Button>
                          </div>
                          <ProgressBar
                            now={Math.max(0, Math.min(100, 100 - (daysLeft / 14) * 100))}
                            variant={getProgressBarVariant(daysLeft)}
                            className="mt-2"
                            style={{ height: '5px' }}
                          />
                        </div>
                      )
                    })
                  )}
                </Card.Body>
              </Card>
            </Col>
            
            <Col lg={4} className="mb-4">
              <Card>
                <Card.Header className="d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">Notifications</h5>
                  {notifications.filter(n => !n.isRead).length > 0 && (
                    <Button variant="link" className="p-0" onClick={handleMarkAllAsRead}>
                      Mark all as read
                    </Button>
                  )}
                </Card.Header>
                <Card.Body className="p-0" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                  {notifications.length === 0 ? (
                    <p className="text-muted text-center py-3">No notifications</p>
                  ) : (
                    notifications.slice(0, 5).map(notification => (
                      <NotificationItem key={notification._id} notification={notification} />
                    ))
                  )}
                  {notifications.length > 5 && (
                    <div className="text-center p-2 border-top">
                      <Link to="/dashboard?tab=notifications" className="btn btn-sm btn-link">
                        View all notifications
                      </Link>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
          
          <Row>
            <Col className="mb-4">
              <Card>
                <Card.Header className="d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">Recent Transactions</h5>
                  <Button as={Link} to="/transactions" variant="outline-primary" size="sm">
                    View All
                  </Button>
                </Card.Header>
                <Card.Body>
                  {stats.recentTransactions.length === 0 ? (
                    <p className="text-muted text-center py-3">No recent transactions</p>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-hover">
                        <thead>
                          <tr>
                            <th>Book</th>
                            <th>Type</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.recentTransactions.map(transaction => (
                            <tr key={transaction._id}>
                              <td>
                                <div className="d-flex align-items-center">
                                  {transaction.book.coverImage ? (
                                    <img
                                      src={transaction.book.coverImage}
                                      alt={transaction.book.title}
                                      className="rounded me-2"
                                      width="30"
                                      height="40"
                                      style={{ objectFit: 'cover' }}
                                    />
                                  ) : (
                                    <div
                                      className="bg-secondary rounded me-2 d-flex align-items-center justify-content-center"
                                      style={{ width: '30px', height: '40px' }}
                                    >
                                      <FaBook className="text-white" size={12} />
                                    </div>
                                  )}
                                  <div>
                                    <div className="fw-bold">{transaction.book.title}</div>
                                    <div className="small text-muted">by {transaction.book.author}</div>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <Badge bg={transaction.type === 'borrow' ? 'success' : 'warning'}>
                                  {transaction.type}
                                </Badge>
                              </td>
                              <td>{new Date(transaction.transactionDate).toLocaleDateString()}</td>
                              <td>
                                <Badge bg={
                                  transaction.status === 'completed' ? 'success' :
                                  transaction.status === 'pending' ? 'warning' :
                                  transaction.status === 'accepted' ? 'info' : 'danger'
                                }>
                                  {transaction.status}
                                </Badge>
                              </td>
                              <td>
                                <Button
                                  as={Link}
                                  to={`/transactions/${transaction._id}`}
                                  variant="outline-primary"
                                  size="sm"
                                >
                                  <FaEye />
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Tab>
        
        <Tab eventKey="my-books" title="My Books">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>My Books</h2>
            <Button as={Link} to="/create-book" variant="primary">
              <FaPlus className="me-2" /> Add New Book
            </Button>
          </div>
          
          {books.length === 0 ? (
            <Card>
              <Card.Body className="text-center py-5">
                <FaBook className="text-muted mb-3" size={48} />
                <h4>No books listed yet</h4>
                <p className="text-muted">Start by adding your first book to share with the community.</p>
                <Button as={Link} to="/create-book" variant="primary">
                  <FaPlus className="me-2" /> Add Your First Book
                </Button>
              </Card.Body>
            </Card>
          ) : (
            <Row>
              {books.map(book => (
                <Col key={book._id} md={4} lg={3} className="mb-4">
                  <BookCard book={book} />
                </Col>
              ))}
            </Row>
          )}
        </Tab>
        
        <Tab eventKey="reading-history" title="Reading History">
          <h2 className="mb-4">Reading History</h2>
          
          <Row>
            <Col md={4} className="mb-4">
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Currently Reading</h5>
                </Card.Header>
                <Card.Body>
                  {userData.readingHistory.currentlyReading.length === 0 ? (
                    <p className="text-muted">No books currently being read</p>
                  ) : (
                    userData.readingHistory.currentlyReading.map(book => (
                      <div key={book._id} className="d-flex align-items-center mb-3">
                        {book.coverImage ? (
                          <img
                            src={book.coverImage}
                            alt={book.title}
                            className="rounded me-2"
                            width="40"
                            height="60"
                            style={{ objectFit: 'cover' }}
                          />
                        ) : (
                          <div
                            className="bg-secondary rounded me-2 d-flex align-items-center justify-content-center"
                            style={{ width: '40px', height: '60px' }}
                          >
                            <FaBook className="text-white" size={12} />
                          </div>
                        )}
                        <div className="flex-grow-1">
                          <h6 className="mb-0">{book.title}</h6>
                          <p className="text-muted small mb-0">by {book.author}</p>
                        </div>
                        <Button
                          variant="outline-success"
                          size="sm"
                          onClick={() => handleAddToReadingHistory('add-completed', book._id)}
                        >
                          Mark as Read
                        </Button>
                      </div>
                    ))
                  )}
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={4} className="mb-4">
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Want to Read</h5>
                </Card.Header>
                <Card.Body>
                  {userData.readingHistory.wantToRead.length === 0 ? (
                    <p className="text-muted">No books in wishlist</p>
                  ) : (
                    userData.readingHistory.wantToRead.map(book => (
                      <div key={book._id} className="d-flex align-items-center mb-3">
                        {book.coverImage ? (
                          <img
                            src={book.coverImage}
                            alt={book.title}
                            className="rounded me-2"
                            width="40"
                            height="60"
                            style={{ objectFit: 'cover' }}
                          />
                        ) : (
                          <div
                            className="bg-secondary rounded me-2 d-flex align-items-center justify-content-center"
                            style={{ width: '40px', height: '60px' }}
                          >
                            <FaBook className="text-white" size={12} />
                          </div>
                        )}
                        <div className="flex-grow-1">
                          <h6 className="mb-0">{book.title}</h6>
                          <p className="text-muted small mb-0">by {book.author}</p>
                        </div>
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => handleAddToReadingHistory('add-current', book._id)}
                        >
                          Start Reading
                        </Button>
                      </div>
                    ))
                  )}
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={4} className="mb-4">
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Completed</h5>
                </Card.Header>
                <Card.Body>
                  {userData.readingHistory.completed.length === 0 ? (
                    <p className="text-muted">No completed books</p>
                  ) : (
                    userData.readingHistory.completed.map(book => (
                      <div key={book._id} className="d-flex align-items-center mb-3">
                        {book.coverImage ? (
                          <img
                            src={book.coverImage}
                            alt={book.title}
                            className="rounded me-2"
                            width="40"
                            height="60"
                            style={{ objectFit: 'cover' }}
                          />
                        ) : (
                          <div
                            className="bg-secondary rounded me-2 d-flex align-items-center justify-content-center"
                            style={{ width: '40px', height: '60px' }}
                          >
                            <FaBook className="text-white" size={12} />
                          </div>
                        )}
                        <div className="flex-grow-1">
                          <h6 className="mb-0">{book.title}</h6>
                          <p className="text-muted small mb-0">by {book.author}</p>
                          {book.averageRating > 0 && (
                            <div className="d-flex align-items-center">
                              <FaStar className="text-warning me-1" size={12} />
                              <small className="text-muted">{book.averageRating.toFixed(1)}</small>
                            </div>
                          )}
                        </div>
                        <Button
                          as={Link}
                          to={`/books/${book._id}`}
                          variant="outline-secondary"
                          size="sm"
                        >
                          View
                        </Button>
                      </div>
                    ))
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Tab>
        
        <Tab eventKey="notifications" title="Notifications">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>Notifications</h2>
            {notifications.filter(n => !n.isRead).length > 0 && (
              <Button variant="outline-primary" onClick={handleMarkAllAsRead}>
                Mark all as read
              </Button>
            )}
          </div>
          
          {notifications.length === 0 ? (
            <Card>
              <Card.Body className="text-center py-5">
                <FaBell className="text-muted mb-3" size={48} />
                <h4>No notifications</h4>
                <p className="text-muted">You don't have any notifications yet.</p>
              </Card.Body>
            </Card>
          ) : (
            <div>
              {notifications.map(notification => (
                <NotificationItem key={notification._id} notification={notification} />
              ))}
            </div>
          )}
        </Tab>
      </Tabs>
    </Container>
  )
}

export default DashboardPage
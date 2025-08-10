import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Container, Row, Col, Card, Button, Badge, Tab, Tabs, Form, Modal } from 'react-bootstrap'
import { FaUser, FaStar, FaEye, FaCalendar, FaMapMarkerAlt, FaBook, FaShare, FaExchangeAlt, FaHandHoldingUsd, FaBookReader, FaHeart, FaRegHeart } from 'react-icons/fa'
import { useSelector, useDispatch } from 'react-redux'
import { getBook, clearBook } from '../redux/slices/bookSlice'
import { borrowBook, buyBook } from '../redux/slices/bookSlice'
import { getBookReviews } from '../redux/slices/reviewSlice'
import { createReview } from '../redux/slices/reviewSlice'
import { likeReview } from '../redux/slices/reviewSlice'
import { addComment } from '../redux/slices/reviewSlice'
import LoadingSpinner from '../components/LoadingSpinner'
import NotificationItem from '../components/NotificationItem'

const BookDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  
  const [showBorrowModal, setShowBorrowModal] = useState(false)
  const [showBuyModal, setShowBuyModal] = useState(false)
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [borrowData, setBorrowData] = useState({
    duration: 14,
    meetingLocation: '',
    meetingDate: '',
    notes: ''
  })
  const [buyData, setBuyData] = useState({
    meetingLocation: '',
    meetingDate: '',
    deliveryMethod: 'in-person',
    notes: ''
  })
  const [reviewData, setReviewData] = useState({
    rating: 5,
    title: '',
    content: ''
  })
  const [commentData, setCommentData] = useState({
    content: ''
  })
  const [activeTab, setActiveTab] = useState('details')
  
  const { book, isLoading } = useSelector((state) => state.books)
  const { reviews } = useSelector((state) => state.reviews)
  const { user } = useSelector((state) => state.auth)
  
  useEffect(() => {
    dispatch(getBook(id))
    dispatch(getBookReviews(id))
    
    return () => {
      dispatch(clearBook())
    }
  }, [dispatch, id])
  
  const handleBorrowSubmit = (e) => {
    e.preventDefault()
    dispatch(borrowBook({ id, borrowData }))
    setShowBorrowModal(false)
    setBorrowData({
      duration: 14,
      meetingLocation: '',
      meetingDate: '',
      notes: ''
    })
  }
  
  const handleBuySubmit = (e) => {
    e.preventDefault()
    dispatch(buyBook({ id, buyData }))
    setShowBuyModal(false)
    setBuyData({
      meetingLocation: '',
      meetingDate: '',
      deliveryMethod: 'in-person',
      notes: ''
    })
  }
  
  const handleReviewSubmit = (e) => {
    e.preventDefault()
    dispatch(createReview({
      book: id,
      ...reviewData
    }))
    setShowReviewModal(false)
    setReviewData({
      rating: 5,
      title: '',
      content: ''
    })
  }
  
  const handleLikeReview = (reviewId) => {
    dispatch(likeReview(reviewId))
  }
  
  const handleCommentSubmit = (e, reviewId) => {
    e.preventDefault()
    dispatch(addComment({
      id: reviewId,
      commentData
    }))
    setCommentData({ content: '' })
  }
  
  const renderRating = (rating) => {
    return (
      <div className="d-flex align-items-center">
        <div className="rating me-2">
          {[...Array(5)].map((_, i) => (
            <FaStar key={i} className={i < Math.floor(rating) ? 'text-warning' : 'text-secondary'} />
          ))}
        </div>
        <span>({rating.toFixed(1)})</span>
      </div>
    )
  }
  
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Available':
        return <Badge className="badge-status badge-available">Available</Badge>
      case 'Borrowed':
        return <Badge className="badge-status badge-borrowed">Borrowed</Badge>
      case 'Sold':
        return <Badge className="badge-status badge-sold">Sold</Badge>
      case 'Reserved':
        return <Badge className="badge-status badge-reserved">Reserved</Badge>
      default:
        return <Badge className="badge-status">{status}</Badge>
    }
  }
  
  if (isLoading) {
    return <LoadingSpinner />
  }
  
  if (!book) {
    return (
      <Container className="py-5 text-center">
        <h2>Book not found</h2>
        <Button as={Link} to="/books" variant="primary" className="mt-3">
          Back to Books
        </Button>
      </Container>
    )
  }
  
  return (
    <Container className="py-4">
      <Row>
        <Col md={4}>
          <Card className="mb-4">
            <Card.Img 
              variant="top" 
              src={book.coverImage || 'https://via.placeholder.com/300x450?text=No+Cover'} 
              alt={book.title}
            />
            <Card.Body className="text-center">
              {getStatusBadge(book.availabilityStatus)}
              <div className="mt-3">
                {book.averageRating > 0 && renderRating(book.averageRating)}
              </div>
              <div className="mt-2 text-muted">
                <FaEye className="me-1" /> {book.views} views
              </div>
            </Card.Body>
          </Card>
          
          {user && user.id !== book.owner._id && (
            <Card className="mb-4">
              <Card.Body>
                <h5 className="mb-3">Actions</h5>
                
                {book.accessPermissions.read && book.digitalCopy.hasDigitalCopy && (
                  <Button 
                    as={Link} 
                    to={`/books/${book._id}/read`} 
                    variant="info" 
                    className="w-100 mb-2"
                  >
                    <FaBookReader className="me-2" /> Read Online
                  </Button>
                )}
                
                {book.accessPermissions.borrow && book.availabilityStatus === 'Available' && (
                  <Button 
                    variant="success" 
                    className="w-100 mb-2"
                    onClick={() => setShowBorrowModal(true)}
                  >
                    <FaExchangeAlt className="me-2" /> Borrow Book
                  </Button>
                )}
                
                {book.accessPermissions.buy && book.availabilityStatus === 'Available' && (
                  <Button 
                    variant="warning" 
                    className="w-100 mb-2"
                    onClick={() => setShowBuyModal(true)}
                  >
                    <FaHandHoldingUsd className="me-2" /> Buy Book
                  </Button>
                )}
                
                <Button variant="outline-primary" className="w-100">
                  <FaHeart className="me-2" /> Add to Wishlist
                </Button>
              </Card.Body>
            </Card>
          )}
        </Col>
        
        <Col md={8}>
          <Card>
            <Card.Body>
              <Card.Title as="h1">{book.title}</Card.Title>
              <Card.Subtitle className="mb-3 text-muted">by {book.author}</Card.Subtitle>
              
              <div className="mb-3">
                <Badge bg="secondary" className="me-2">{book.genre}</Badge>
                <Badge bg="info">{book.language}</Badge>
                {book.publicationYear && (
                  <Badge bg="light" text="dark" className="ms-2">
                    Published: {book.publicationYear}
                  </Badge>
                )}
              </div>
              
              <Tabs
                activeKey={activeTab}
                onSelect={(k) => setActiveTab(k)}
                className="mb-4"
              >
                <Tab eventKey="details" title="Details">
                  <h4 className="mt-3">Description</h4>
                  <p>{book.description || 'No description available.'}</p>
                  
                  <h4 className="mt-4">Book Information</h4>
                  <Row>
                    <Col md={6}>
                      <p><strong>Condition:</strong> {book.condition}</p>
                      <p><strong>Publisher:</strong> {book.publisher || 'N/A'}</p>
                      {book.isbn && <p><strong>ISBN:</strong> {book.isbn}</p>}
                    </Col>
                    <Col md={6}>
                      <p><strong>Language:</strong> {book.language}</p>
                      <p><strong>Genre:</strong> {book.genre}</p>
                      <p><strong>Availability:</strong> {book.availabilityStatus}</p>
                    </Col>
                  </Row>
                  
                  {book.price > 0 && book.accessPermissions.buy && (
                    <div className="mt-4">
                      <h4>Price Information</h4>
                      <h3>৳{book.price}</h3>
                      {book.negotiable && <p className="text-muted">Price is negotiable</p>}
                    </div>
                  )}
                  
                  {book.accessPermissions.borrow && (
                    <div className="mt-4">
                      <h4>Borrowing Terms</h4>
                      <p><strong>Maximum Duration:</strong> {book.borrowingTerms.maxDuration} days</p>
                      {book.borrowingTerms.depositRequired && (
                        <p><strong>Deposit Required:</strong> ৳{book.borrowingTerms.depositAmount}</p>
                      )}
                    </div>
                  )}
                </Tab>
                
                <Tab eventKey="owner" title="Owner">
                  <div className="d-flex align-items-center mt-3">
                    {book.owner.profilePicture ? (
                      <img
                        src={book.owner.profilePicture}
                        alt={book.owner.username}
                        className="rounded-circle me-3"
                        width="60"
                        height="60"
                      />
                    ) : (
                      <div className="bg-secondary rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '60px', height: '60px' }}>
                        <FaUser className="text-white" size={24} />
                      </div>
                    )}
                    <div>
                      <h4 className="mb-0">{book.owner.username}</h4>
                      <p className="text-muted mb-0">
                        {book.owner.accountType === 'bookshop' ? 'Bookshop' : 'Member'}
                      </p>
                    </div>
                  </div>
                  
                  {book.owner.personalInfo && (
                    <div className="mt-4">
                      <h5>Contact Information</h5>
                      {book.owner.personalInfo.location.district && (
                        <p><FaMapMarkerAlt className="me-2" /> {book.owner.personalInfo.location.district}, {book.owner.personalInfo.location.area}</p>
                      )}
                      {book.owner.personalInfo.bio && (
                        <p>{book.owner.personalInfo.bio}</p>
                      )}
                    </div>
                  )}
                  
                  <Button 
                    as={Link} 
                    to={`/profile/${book.owner._id}`} 
                    variant="outline-primary" 
                    className="mt-3"
                  >
                    View Profile
                  </Button>
                </Tab>
                
                <Tab eventKey="reviews" title={`Reviews (${reviews.length})`}>
                  <div className="d-flex justify-content-between align-items-center mt-3">
                    <h4>Customer Reviews</h4>
                    {user && user.id !== book.owner._id && (
                      <Button variant="primary" onClick={() => setShowReviewModal(true)}>
                        Add Review
                      </Button>
                    )}
                  </div>
                  
                  {reviews.length === 0 ? (
                    <p className="text-muted mt-3">No reviews yet. Be the first to review this book!</p>
                  ) : (
                    <div className="mt-3">
                      {reviews.map(review => (
                        <Card key={review._id} className="mb-3">
                          <Card.Body>
                            <div className="d-flex justify-content-between">
                              <div className="d-flex align-items-center">
                                {review.user.profilePicture ? (
                                  <img
                                    src={review.user.profilePicture}
                                    alt={review.user.username}
                                    className="rounded-circle me-2"
                                    width="40"
                                    height="40"
                                  />
                                ) : (
                                  <div className="bg-secondary rounded-circle d-flex align-items-center justify-content-center me-2" style={{ width: '40px', height: '40px' }}>
                                    <FaUser className="text-white" size={16} />
                                  </div>
                                )}
                                <div>
                                  <h6 className="mb-0">{review.user.username}</h6>
                                  <small className="text-muted">
                                    {new Date(review.createdAt).toLocaleDateString()}
                                  </small>
                                </div>
                              </div>
                              <div>
                                {renderRating(review.rating)}
                              </div>
                            </div>
                            
                            {review.title && <h5 className="mt-3">{review.title}</h5>}
                            <p className="mt-2">{review.content}</p>
                            
                            <div className="d-flex justify-content-between align-items-center mt-3">
                              <div>
                                <Button 
                                  variant="outline-secondary" 
                                  size="sm"
                                  onClick={() => handleLikeReview(review._id)}
                                >
                                  <FaHeart className={review.likes.includes(user?.id) ? 'text-danger' : ''} /> {review.likes.length}
                                </Button>
                              </div>
                            </div>
                            
                            {/* Comments */}
                            {review.comments.length > 0 && (
                              <div className="mt-3">
                                <h6>Comments</h6>
                                {review.comments.map(comment => (
                                  <div key={comment._id} className="mb-2">
                                    <div className="d-flex align-items-center">
                                      {comment.user.profilePicture ? (
                                        <img
                                          src={comment.user.profilePicture}
                                          alt={comment.user.username}
                                          className="rounded-circle me-2"
                                          width="30"
                                          height="30"
                                        />
                                      ) : (
                                        <div className="bg-secondary rounded-circle d-flex align-items-center justify-content-center me-2" style={{ width: '30px', height: '30px' }}>
                                          <FaUser className="text-white" size={12} />
                                        </div>
                                      )}
                                      <div>
                                        <strong>{comment.user.username}</strong>
                                        <small className="text-muted ms-2">
                                          {new Date(comment.createdAt).toLocaleDateString()}
                                        </small>
                                      </div>
                                    </div>
                                    <p className="ms-4">{comment.content}</p>
                                  </div>
                                ))}
                              </div>
                            )}
                            
                            {/* Add Comment Form */}
                            {user && (
                              <Form onSubmit={(e) => handleCommentSubmit(e, review._id)} className="mt-3">
                                <Form.Group>
                                  <Form.Control
                                    as="textarea"
                                    rows={2}
                                    placeholder="Add a comment..."
                                    value={commentData.content}
                                    onChange={(e) => setCommentData({ content: e.target.value })}
                                  />
                                </Form.Group>
                                <Button type="submit" variant="primary" size="sm" className="mt-2">
                                  Post Comment
                                </Button>
                              </Form>
                            )}
                          </Card.Body>
                        </Card>
                      ))}
                    </div>
                  )}
                </Tab>
              </Tabs>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      {/* Borrow Modal */}
      <Modal show={showBorrowModal} onHide={() => setShowBorrowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Borrow Request</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleBorrowSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Duration (days)</Form.Label>
              <Form.Control
                type="number"
                min="1"
                max={book.borrowingTerms.maxDuration}
                value={borrowData.duration}
                onChange={(e) => setBorrowData({...borrowData, duration: parseInt(e.target.value)})}
                required
              />
              <Form.Text className="text-muted">
                Maximum duration: {book.borrowingTerms.maxDuration} days
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Meeting Location</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter meeting location"
                value={borrowData.meetingLocation}
                onChange={(e) => setBorrowData({...borrowData, meetingLocation: e.target.value})}
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Meeting Date</Form.Label>
              <Form.Control
                type="date"
                value={borrowData.meetingDate}
                onChange={(e) => setBorrowData({...borrowData, meetingDate: e.target.value})}
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Notes (Optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Add any additional information"
                value={borrowData.notes}
                onChange={(e) => setBorrowData({...borrowData, notes: e.target.value})}
              />
            </Form.Group>
            
            <div className="d-flex justify-content-end">
              <Button variant="secondary" className="me-2" onClick={() => setShowBorrowModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Send Request
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
      
      {/* Buy Modal */}
      <Modal show={showBuyModal} onHide={() => setShowBuyModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Purchase Request</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3">
            <h4>{book.title}</h4>
            <p>by {book.author}</p>
            <h3>৳{book.price}</h3>
            {book.negotiable && <p className="text-muted">Price is negotiable</p>}
          </div>
          
          <Form onSubmit={handleBuySubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Meeting Location</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter meeting location"
                value={buyData.meetingLocation}
                onChange={(e) => setBuyData({...buyData, meetingLocation: e.target.value})}
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Meeting Date</Form.Label>
              <Form.Control
                type="date"
                value={buyData.meetingDate}
                onChange={(e) => setBuyData({...buyData, meetingDate: e.target.value})}
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Delivery Method</Form.Label>
              <Form.Select
                value={buyData.deliveryMethod}
                onChange={(e) => setBuyData({...buyData, deliveryMethod: e.target.value})}
              >
                <option value="in-person">In-person Exchange</option>
                <option value="courier">Courier Delivery</option>
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Notes (Optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Add any additional information"
                value={buyData.notes}
                onChange={(e) => setBuyData({...buyData, notes: e.target.value})}
              />
            </Form.Group>
            
            <div className="d-flex justify-content-end">
              <Button variant="secondary" className="me-2" onClick={() => setShowBuyModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Send Request
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
      
      {/* Review Modal */}
      <Modal show={showReviewModal} onHide={() => setShowReviewModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add Review</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleReviewSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Rating</Form.Label>
              <Form.Select
                value={reviewData.rating}
                onChange={(e) => setReviewData({...reviewData, rating: parseInt(e.target.value)})}
              >
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Title (Optional)</Form.Label>
              <Form.Control
                type="text"
                placeholder="Review title"
                value={reviewData.title}
                onChange={(e) => setReviewData({...reviewData, title: e.target.value})}
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Review</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                placeholder="Write your review"
                value={reviewData.content}
                onChange={(e) => setReviewData({...reviewData, content: e.target.value})}
                required
              />
            </Form.Group>
            
            <div className="d-flex justify-content-end">
              <Button variant="secondary" className="me-2" onClick={() => setShowReviewModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Submit Review
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  )
}

export default BookDetailPage
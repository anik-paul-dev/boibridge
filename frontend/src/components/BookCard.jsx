import { Link } from 'react-router-dom'
import { Card, Button, Badge } from 'react-bootstrap'
import { FaBook, FaStar, FaEye, FaShare, FaBookReader, FaHandHoldingUsd, FaExchangeAlt } from 'react-icons/fa'

const BookCard = ({ book }) => {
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

  const renderRating = (rating) => {
    return (
      <div className="d-flex align-items-center mb-2">
        <div className="rating me-2">
          {[...Array(5)].map((_, i) => (
            <FaStar key={i} className={i < Math.floor(rating) ? 'text-warning' : 'text-secondary'} />
          ))}
        </div>
        <span className="small text-muted">({rating.toFixed(1)})</span>
      </div>
    )
  }

  return (
    <Card className="book-card h-100">
      <div className="position-relative">
        <Card.Img 
          variant="top" 
          src={book.coverImage || 'https://via.placeholder.com/300x450?text=No+Cover'} 
          className="book-cover"
          alt={book.title}
        />
        <div className="position-absolute top-0 end-0 p-2">
          {getStatusBadge(book.availabilityStatus)}
        </div>
      </div>
      <Card.Body className="d-flex flex-column">
        <Card.Title className="text-truncate">{book.title}</Card.Title>
        <Card.Subtitle className="mb-2 text-muted">by {book.author}</Card.Subtitle>
        
        <div className="mb-2">
          <Badge bg="secondary" className="me-1">{book.genre}</Badge>
          <Badge bg="info">{book.language}</Badge>
        </div>
        
        {book.averageRating > 0 && renderRating(book.averageRating)}
        
        <Card.Text className="text-muted small mb-3">
          Condition: {book.condition} | Views: {book.views}
        </Card.Text>
        
        <div className="mt-auto">
          {book.price > 0 && book.accessPermissions.buy && (
            <div className="mb-2">
              <span className="fw-bold">৳{book.price}</span>
              {book.negotiable && <span className="text-muted small ms-2">(Negotiable)</span>}
            </div>
          )}
          
          <div className="d-flex flex-wrap">
            <Link to={`/books/${book._id}`} className="btn btn-primary btn-sm btn-action">
              <FaEye className="me-1" /> Details
            </Link>
            
            {book.accessPermissions.read && book.digitalCopy.hasDigitalCopy && (
              <Link to={`/books/${book._id}/read`} className="btn btn-outline-info btn-sm btn-action">
                <FaBookReader className="me-1" /> Read
              </Link>
            )}
            
            {book.accessPermissions.borrow && book.availabilityStatus === 'Available' && (
              <Link to={`/books/${book._id}/borrow`} className="btn btn-outline-success btn-sm btn-action">
                <FaExchangeAlt className="me-1" /> Borrow
              </Link>
            )}
            
            {book.accessPermissions.buy && book.availabilityStatus === 'Available' && (
              <Link to={`/books/${book._id}/buy`} className="btn btn-outline-warning btn-sm btn-action">
                <FaHandHoldingUsd className="me-1" /> Buy
              </Link>
            )}
          </div>
        </div>
      </Card.Body>
    </Card>
  )
}

export default BookCard
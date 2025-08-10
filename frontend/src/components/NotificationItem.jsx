import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { Card, Badge, Button } from 'react-bootstrap'
import { FaUser, FaBook, FaUsers, FaCheck, FaTimes } from 'react-icons/fa'
import { markNotificationAsRead } from '../redux/slices/userSlice'

const NotificationItem = ({ notification }) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const dispatch = useDispatch()

  const handleMarkAsRead = () => {
    if (!notification.isRead) {
      dispatch(markNotificationAsRead(notification._id))
    }
  }

  const getIcon = () => {
    switch (notification.type) {
      case 'borrow_request':
      case 'borrow_accepted':
      case 'borrow_rejected':
      case 'borrow_reminder':
        return <FaBook className="text-primary" />
      case 'purchase_request':
      case 'purchase_accepted':
      case 'purchase_rejected':
        return <FaBook className="text-success" />
      case 'book_club_invitation':
      case 'book_club_meeting_reminder':
        return <FaUsers className="text-info" />
      default:
        return <FaUser className="text-secondary" />
    }
  }

  const getBadgeVariant = () => {
    switch (notification.type) {
      case 'borrow_accepted':
      case 'purchase_accepted':
        return 'success'
      case 'borrow_rejected':
      case 'purchase_rejected':
        return 'danger'
      case 'borrow_reminder':
      case 'book_club_meeting_reminder':
        return 'warning'
      default:
        return 'primary'
    }
  }

  const getLink = () => {
    if (notification.relatedBook) {
      return `/books/${notification.relatedBook}`
    } else if (notification.relatedBookClub) {
      return `/book-clubs/${notification.relatedBookClub}`
    } else if (notification.relatedTransaction) {
      return `/transactions/${notification.relatedTransaction}`
    } else {
      return '/dashboard'
    }
  }

  return (
    <Card 
      className={`mb-3 ${!notification.isRead ? 'border-primary' : ''}`}
      onClick={handleMarkAsRead}
    >
      <Card.Body className="p-3">
        <div className="d-flex align-items-start">
          <div className="me-3 mt-1">{getIcon()}</div>
          <div className="flex-grow-1">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <h6 className="mb-1">{notification.title}</h6>
                <Badge bg={getBadgeVariant()} className="mb-2">
                  {notification.type.replace(/_/g, ' ')}
                </Badge>
              </div>
              <small className="text-muted">
                {new Date(notification.createdAt).toLocaleDateString()}
              </small>
            </div>
            
            <p className={`mb-2 ${isExpanded ? '' : 'text-truncate'}`}>
              {notification.message}
            </p>
            
            {notification.message.length > 100 && (
              <Button 
                variant="link" 
                className="p-0 mb-2" 
                onClick={(e) => {
                  e.stopPropagation()
                  setIsExpanded(!isExpanded)
                }}
              >
                {isExpanded ? 'Show less' : 'Show more'}
              </Button>
            )}
            
            <div className="d-flex justify-content-between align-items-center">
              <Link to={getLink} className="btn btn-sm btn-outline-primary">
                View Details
              </Link>
              
              {notification.isRead ? (
                <FaCheck className="text-success" />
              ) : (
                <FaTimes className="text-danger" />
              )}
            </div>
          </div>
        </div>
      </Card.Body>
    </Card>
  )
}

export default NotificationItem
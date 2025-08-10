import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { Row, Col, Container, Card, Button } from 'react-bootstrap'
import { FaBook, FaUsers, FaExchangeAlt, FaArrowRight, FaStar } from 'react-icons/fa'
import BookCard from '../components/BookCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { getBooks, getFeaturedBooks } from '../redux/slices/bookSlice'

const HomePage = () => {
  const [recentBooks, setRecentBooks] = useState([])
  const [loading, setLoading] = useState(true)
  
  const dispatch = useDispatch()
  const { books: featuredBooks, isLoading: featuredLoading } = useSelector((state) => state.books)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get featured books
        dispatch(getFeaturedBooks())
        
        // Get recent books
        const response = await dispatch(getBooks({ limit: 6 }))
        setRecentBooks(response.payload.books)
        setLoading(false)
      } catch (error) {
        console.error('Error fetching data:', error)
        setLoading(false)
      }
    }
    
    fetchData()
  }, [dispatch])
  
  const features = [
    {
      icon: <FaBook className="feature-icon" />,
      title: 'Extensive Collection',
      description: 'Browse thousands of books across various genres and languages.'
    },
    {
      icon: <FaExchangeAlt className="feature-icon" />,
      title: 'Easy Exchange',
      description: 'Borrow, share, or buy books with our community of book lovers.'
    },
    {
      icon: <FaUsers className="feature-icon" />,
      title: 'Join Book Clubs',
      description: 'Connect with like-minded readers through our book club feature.'
    }
  ]
  
  const testimonials = [
    {
      name: 'Ayesha Rahman',
      role: 'Student',
      content: 'BoiBazaar has completely changed how I access books. I can now borrow textbooks instead of buying them!',
      rating: 5
    },
    {
      name: 'Rafiq Ahmed',
      role: 'Bookshop Owner',
      content: 'As a bookshop owner, BoiBazaar has helped me reach more customers and manage my inventory better.',
      rating: 4
    },
    {
      name: 'Nusrat Jahan',
      role: 'Book Lover',
      content: 'I love the book club feature! I\'ve met so many wonderful people who share my passion for reading.',
      rating: 5
    }
  ]
  
  const renderRating = (rating) => {
    return (
      <div className="d-flex justify-content-center mb-3">
        {[...Array(5)].map((_, i) => (
          <FaStar key={i} className={i < rating ? 'text-warning' : 'text-secondary'} />
        ))}
      </div>
    )
  }
  
  if (loading) {
    return <LoadingSpinner />
  }
  
  return (
    <>
      {/* Hero Section */}
      <section className="hero-section">
        <Container>
          <h1>Welcome to BoiBazaar</h1>
          <p className="lead">
            Bangladesh's premier community book exchange platform. Discover, share, and enjoy books with fellow readers across the country.
          </p>
          <div className="d-flex justify-content-center gap-3">
            <Button as={Link} to="/books" variant="light" size="lg">
              Browse Books
            </Button>
            <Button as={Link} to="/register" variant="outline-light" size="lg">
              Join Now
            </Button>
          </div>
        </Container>
      </section>
      
      {/* Features Section */}
      <section className="py-5">
        <Container>
          <h2 className="section-title">Why Choose BoiBazaar?</h2>
          <Row>
            {features.map((feature, index) => (
              <Col md={4} key={index} className="mb-4">
                <Card className="h-100 text-center p-4">
                  <div className="mb-3">{feature.icon}</div>
                  <Card.Title>{feature.title}</Card.Title>
                  <Card.Text>{feature.description}</Card.Text>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>
      
      {/* Featured Books Section */}
      <section className="py-5 bg-light">
        <Container>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="section-title mb-0">Featured Books</h2>
            <Button as={Link} to="/books" variant="outline-primary">
              View All <FaArrowRight className="ms-1" />
            </Button>
          </div>
          
          {featuredLoading ? (
            <LoadingSpinner />
          ) : (
            <Row>
              {featuredBooks.slice(0, 4).map((book) => (
                <Col key={book._id} md={3} className="mb-4">
                  <BookCard book={book} />
                </Col>
              ))}
            </Row>
          )}
        </Container>
      </section>
      
      {/* Recent Books Section */}
      <section className="py-5">
        <Container>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="section-title mb-0">Recent Additions</h2>
            <Button as={Link} to="/books" variant="outline-primary">
              View All <FaArrowRight className="ms-1" />
            </Button>
          </div>
          
          <Row>
            {recentBooks.map((book) => (
              <Col key={book._id} md={4} lg={2} className="mb-4">
                <BookCard book={book} />
              </Col>
            ))}
          </Row>
        </Container>
      </section>
      
      {/* Testimonials Section */}
      <section className="py-5 bg-light">
        <Container>
          <h2 className="section-title">What Our Users Say</h2>
          <Row>
            {testimonials.map((testimonial, index) => (
              <Col md={4} key={index} className="mb-4">
                <Card className="h-100 p-4">
                  {renderRating(testimonial.rating)}
                  <Card.Text className="text-center mb-3">"{testimonial.content}"</Card.Text>
                  <Card.Footer className="text-center bg-transparent border-0">
                    <strong>{testimonial.name}</strong>
                    <div className="text-muted small">{testimonial.role}</div>
                  </Card.Footer>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>
      
      {/* CTA Section */}
      <section className="py-5 bg-primary text-white">
        <Container className="text-center">
          <h2 className="mb-4">Join Our Community of Book Lovers</h2>
          <p className="lead mb-4">
            Sign up today and start exploring the world of books with BoiBazaar.
          </p>
          <Button as={Link} to="/register" variant="light" size="lg">
            Get Started Now
          </Button>
        </Container>
      </section>
    </>
  )
}

export default HomePage
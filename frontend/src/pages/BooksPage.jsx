import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Container, Row, Col, Form, Button, Dropdown } from 'react-bootstrap'
import { FaSearch, FaFilter, FaSort } from 'react-icons/fa'
import BookCard from '../components/BookCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { getBooks } from '../redux/slices/bookSlice'
import { useSelector, useDispatch } from 'react-redux'

const BooksPage = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    genre: '',
    language: '',
    location: '',
    availability: '',
    sortBy: 'newest'
  })
  
  const dispatch = useDispatch()
  const { books, isLoading, pagination } = useSelector((state) => state.books)
  
  useEffect(() => {
    const params = {
      page: searchParams.get('page') || 1,
      limit: 12,
      search: filters.search,
      genre: filters.genre,
      language: filters.language,
      location: filters.location,
      availability: filters.availability
    }
    
    dispatch(getBooks(params))
  }, [dispatch, searchParams, filters])
  
  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters(prev => ({ ...prev, [name]: value }))
    setSearchParams(new URLSearchParams({ page: 1 }))
  }
  
  const handlePageChange = (page) => {
    setSearchParams(new URLSearchParams({ page }))
  }
  
  const genres = [
    'Fiction', 'Non-Fiction', 'Mystery', 'Thriller', 'Romance', 
    'Science Fiction', 'Fantasy', 'Biography', 'History', 'Self-Help',
    'Academic', 'Bengali Literature', 'English Literature', 'Poetry', 'Drama'
  ]
  
  const languages = ['Bengali', 'English', 'Other']
  
  const availabilityOptions = [
    { value: '', label: 'All' },
    { value: 'Available', label: 'Available' },
    { value: 'Borrowed', label: 'Borrowed' },
    { value: 'Sold', label: 'Sold' }
  ]
  
  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'popular', label: 'Most Popular' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' }
  ]
  
  const renderPagination = () => {
    if (pagination.pages <= 1) return null
    
    let items = []
    for (let number = 1; number <= pagination.pages; number++) {
      items.push(
        <Button
          key={number}
          variant={pagination.page === number ? "primary" : "outline-primary"}
          className="me-1"
          onClick={() => handlePageChange(number)}
        >
          {number}
        </Button>
      )
    }
    
    return (
      <div className="d-flex justify-content-center mt-4">
        {items}
      </div>
    )
  }
  
  return (
    <Container className="py-4">
      <h1 className="mb-4">Browse Books</h1>
      
      {/* Search and Filters */}
      <Row className="mb-4">
        <Col md={8}>
          <Form.Group>
            <div className="input-group">
              <span className="input-group-text">
                <FaSearch />
              </span>
              <Form.Control
                type="text"
                placeholder="Search by title, author, or description..."
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
              />
            </div>
          </Form.Group>
        </Col>
        <Col md={4}>
          <div className="d-flex gap-2">
            <Dropdown>
              <Dropdown.Toggle variant="outline-secondary" id="dropdown-genre">
                <FaFilter className="me-1" /> Genre
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item onClick={() => setFilters(prev => ({ ...prev, genre: '' }))}>
                  All Genres
                </Dropdown.Item>
                {genres.map(genre => (
                  <Dropdown.Item 
                    key={genre} 
                    onClick={() => setFilters(prev => ({ ...prev, genre }))}
                    active={filters.genre === genre}
                  >
                    {genre}
                  </Dropdown.Item>
                ))}
              </Dropdown.Menu>
            </Dropdown>
            
            <Dropdown>
              <Dropdown.Toggle variant="outline-secondary" id="dropdown-sort">
                <FaSort className="me-1" /> Sort
              </Dropdown.Toggle>
              <Dropdown.Menu>
                {sortOptions.map(option => (
                  <Dropdown.Item 
                    key={option.value} 
                    onClick={() => setFilters(prev => ({ ...prev, sortBy: option.value }))}
                    active={filters.sortBy === option.value}
                  >
                    {option.label}
                  </Dropdown.Item>
                ))}
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </Col>
      </Row>
      
      {/* Advanced Filters */}
      <Row className="mb-4">
        <Col md={3}>
          <Form.Group>
            <Form.Label>Language</Form.Label>
            <Form.Select name="language" value={filters.language} onChange={handleFilterChange}>
              <option value="">All Languages</option>
              {languages.map(language => (
                <option key={language} value={language}>{language}</option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>
        <Col md={3}>
          <Form.Group>
            <Form.Label>Availability</Form.Label>
            <Form.Select name="availability" value={filters.availability} onChange={handleFilterChange}>
              {availabilityOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>
        <Col md={3}>
          <Form.Group>
            <Form.Label>Location</Form.Label>
            <Form.Control
              type="text"
              placeholder="District or area"
              name="location"
              value={filters.location}
              onChange={handleFilterChange}
            />
          </Form.Group>
        </Col>
        <Col md={3} className="d-flex align-items-end">
          <Button 
            variant="outline-secondary" 
            onClick={() => setFilters({
              search: '',
              genre: '',
              language: '',
              location: '',
              availability: '',
              sortBy: 'newest'
            })}
            className="w-100"
          >
            Clear Filters
          </Button>
        </Col>
      </Row>
      
      {/* Books Grid */}
      {isLoading ? (
        <LoadingSpinner />
      ) : books.length === 0 ? (
        <div className="text-center py-5">
          <h3>No books found</h3>
          <p>Try adjusting your filters or search terms</p>
        </div>
      ) : (
        <>
          <Row>
            {books.map(book => (
              <Col key={book._id} md={4} lg={3} className="mb-4">
                <BookCard book={book} />
              </Col>
            ))}
          </Row>
          {renderPagination()}
        </>
      )}
    </Container>
  )
}

export default BooksPage
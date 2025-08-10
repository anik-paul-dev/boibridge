import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Form, Button, Card, Container, Row, Col, Alert } from 'react-bootstrap'
import { FaBook, FaImage, FaSave } from 'react-icons/fa'
import { useSelector, useDispatch } from 'react-redux'
import { createBook, reset } from '../redux/slices/bookSlice'

const CreateBookPage = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  
  const { isLoading, isSuccess, isError, message } = useSelector((state) => state.books)
  const { user } = useSelector((state) => state.auth)
  
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    genre: '',
    language: 'Bengali',
    publicationYear: '',
    publisher: '',
    description: '',
    condition: 'Good',
    price: 0,
    negotiable: false,
    accessPermissions: {
      read: false,
      share: false,
      borrow: true,
      buy: false
    },
    digitalCopy: {
      hasDigitalCopy: false,
      fileUrl: '',
      fileType: 'pdf'
    },
    borrowingTerms: {
      maxDuration: 14,
      depositRequired: false,
      depositAmount: 0
    },
    location: {
      district: user?.personalInfo?.location?.district || '',
      area: user?.personalInfo?.location?.area || '',
      coordinates: {
        latitude: null,
        longitude: null
      }
    },
    tags: [],
    stockQuantity: 1,
    discount: 0,
    specialOffer: {
      title: '',
      description: '',
      validUntil: ''
    }
  })
  
  const [coverImage, setCoverImage] = useState('')
  const [digitalFile, setDigitalFile] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [validated, setValidated] = useState(false)
  
  useEffect(() => {
    if (isSuccess) {
      navigate('/dashboard')
      dispatch(reset())
    }
  }, [isSuccess, navigate, dispatch])
  
  const onChange = (e) => {
    const { name, value, type, checked } = e.target
    
    if (name.startsWith('accessPermissions.')) {
      const permission = name.split('.')[1]
      setFormData(prev => ({
        ...prev,
        accessPermissions: {
          ...prev.accessPermissions,
          [permission]: type === 'checkbox' ? checked : value
        }
      }))
    } else if (name.startsWith('digitalCopy.')) {
      const field = name.split('.')[1]
      setFormData(prev => ({
        ...prev,
        digitalCopy: {
          ...prev.digitalCopy,
          [field]: type === 'checkbox' ? checked : value
        }
      }))
    } else if (name.startsWith('borrowingTerms.')) {
      const field = name.split('.')[1]
      setFormData(prev => ({
        ...prev,
        borrowingTerms: {
          ...prev.borrowingTerms,
          [field]: type === 'checkbox' ? checked : value
        }
      }))
    } else if (name.startsWith('location.')) {
      const field = name.split('.')[1]
      setFormData(prev => ({
        ...prev,
        location: {
          ...prev.location,
          [field]: value
        }
      }))
    } else if (name.startsWith('specialOffer.')) {
      const field = name.split('.')[1]
      setFormData(prev => ({
        ...prev,
        specialOffer: {
          ...prev.specialOffer,
          [field]: value
        }
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }))
    }
  }
  
  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setCoverImage(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }
  
  const handleDigitalFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setDigitalFile(reader.result)
        setFormData(prev => ({
          ...prev,
          digitalCopy: {
            ...prev.digitalCopy,
            hasDigitalCopy: true,
            fileType: file.name.endsWith('.pdf') ? 'pdf' : 'epub'
          }
        }))
      }
      reader.readAsDataURL(file)
    }
  }
  
  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }))
      setTagInput('')
    }
  }
  
  const handleRemoveTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }))
  }
  
  const handleSubmit = (e) => {
    e.preventDefault()
    const form = e.currentTarget
    
    if (form.checkValidity() === false) {
      e.stopPropagation()
      setValidated(true)
      return
    }
    
    const bookData = {
      ...formData,
      coverImage,
      digitalCopy: {
        ...formData.digitalCopy,
        file: digitalFile
      }
    }
    
    dispatch(createBook(bookData))
  }
  
  const genres = [
    'Fiction', 'Non-Fiction', 'Mystery', 'Thriller', 'Romance', 
    'Science Fiction', 'Fantasy', 'Biography', 'History', 'Self-Help',
    'Academic', 'Bengali Literature', 'English Literature', 'Poetry', 'Drama',
    'Religion', 'Philosophy', 'Business', 'Health', 'Travel', 'Children'
  ]
  
  const languages = ['Bengali', 'English', 'Other']
  
  const conditions = ['Like New', 'Good', 'Acceptable', 'Poor']
  
  return (
    <Container className="py-4">
      <h1 className="mb-4">Add New Book</h1>
      
      {isError && <Alert variant="danger">{message}</Alert>}
      
      <Card>
        <Card.Body>
          <Form noValidate validated={validated} onSubmit={handleSubmit}>
            <Row>
              <Col md={8}>
                <h4 className="mb-4">Basic Information</h4>
                
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="title">
                      <Form.Label>Book Title *</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter book title"
                        name="title"
                        value={formData.title}
                        onChange={onChange}
                        required
                      />
                      <Form.Control.Feedback type="invalid">
                        Please provide a book title.
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="author">
                      <Form.Label>Author *</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter author name"
                        name="author"
                        value={formData.author}
                        onChange={onChange}
                        required
                      />
                      <Form.Control.Feedback type="invalid">
                        Please provide an author name.
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>
                
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="isbn">
                      <Form.Label>ISBN</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter ISBN (optional)"
                        name="isbn"
                        value={formData.isbn}
                        onChange={onChange}
                      />
                    </Form.Group>
                  </Col>
                  
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="genre">
                      <Form.Label>Genre *</Form.Label>
                      <Form.Select
                        name="genre"
                        value={formData.genre}
                        onChange={onChange}
                        required
                      >
                        <option value="">Select a genre</option>
                        {genres.map(genre => (
                          <option key={genre} value={genre}>{genre}</option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        Please select a genre.
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>
                
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="language">
                      <Form.Label>Language *</Form.Label>
                      <Form.Select
                        name="language"
                        value={formData.language}
                        onChange={onChange}
                        required
                      >
                        {languages.map(language => (
                          <option key={language} value={language}>{language}</option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        Please select a language.
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="publicationYear">
                      <Form.Label>Publication Year</Form.Label>
                      <Form.Control
                        type="number"
                        placeholder="Enter publication year"
                        name="publicationYear"
                        value={formData.publicationYear}
                        onChange={onChange}
                        min="1800"
                        max={new Date().getFullYear()}
                      />
                    </Form.Group>
                  </Col>
                </Row>
                
                <Form.Group className="mb-3" controlId="publisher">
                  <Form.Label>Publisher</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter publisher name"
                    name="publisher"
                    value={formData.publisher}
                    onChange={onChange}
                  />
                </Form.Group>
                
                <Form.Group className="mb-3" controlId="description">
                  <Form.Label>Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    placeholder="Enter book description"
                    name="description"
                    value={formData.description}
                    onChange={onChange}
                  />
                </Form.Group>
                
                <h4 className="mb-4 mt-5">Condition & Pricing</h4>
                
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="condition">
                      <Form.Label>Condition *</Form.Label>
                      <Form.Select
                        name="condition"
                        value={formData.condition}
                        onChange={onChange}
                        required
                      >
                        {conditions.map(condition => (
                          <option key={condition} value={condition}>{condition}</option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        Please select a condition.
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="price">
                      <Form.Label>Price (৳)</Form.Label>
                      <Form.Control
                        type="number"
                        placeholder="Enter price"
                        name="price"
                        value={formData.price}
                        onChange={onChange}
                        min="0"
                        step="0.01"
                      />
                    </Form.Group>
                  </Col>
                </Row>
                
                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    label="Price is negotiable"
                    name="negotiable"
                    checked={formData.negotiable}
                    onChange={onChange}
                  />
                </Form.Group>
                
                <h4 className="mb-4 mt-5">Access Permissions</h4>
                
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        label="Allow reading online"
                        name="accessPermissions.read"
                        checked={formData.accessPermissions.read}
                        onChange={onChange}
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        label="Allow sharing"
                        name="accessPermissions.share"
                        checked={formData.accessPermissions.share}
                        onChange={onChange}
                      />
                    </Form.Group>
                  </Col>
                  
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        label="Allow borrowing"
                        name="accessPermissions.borrow"
                        checked={formData.accessPermissions.borrow}
                        onChange={onChange}
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        label="Allow buying"
                        name="accessPermissions.buy"
                        checked={formData.accessPermissions.buy}
                        onChange={onChange}
                      />
                    </Form.Group>
                  </Col>
                </Row>
                
                <h4 className="mb-4 mt-5">Location</h4>
                
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="district">
                      <Form.Label>District</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter district"
                        name="location.district"
                        value={formData.location.district}
                        onChange={onChange}
                      />
                    </Form.Group>
                  </Col>
                  
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="area">
                      <Form.Label>Area</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter area"
                        name="location.area"
                        value={formData.location.area}
                        onChange={onChange}
                      />
                    </Form.Group>
                  </Col>
                </Row>
                
                <h4 className="mb-4 mt-5">Tags</h4>
                
                <Form.Group className="mb-3">
                  <div className="d-flex">
                    <Form.Control
                      type="text"
                      placeholder="Add a tag"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                    />
                    <Button variant="outline-secondary" onClick={handleAddTag} className="ms-2">
                      Add
                    </Button>
                  </div>
                </Form.Group>
                
                <div className="mb-3">
                  {formData.tags.map(tag => (
                    <span key={tag} className="badge bg-secondary me-2 mb-2">
                      {tag}
                      <button 
                        type="button" 
                        className="btn-close btn-close-white ms-1" 
                        onClick={() => handleRemoveTag(tag)}
                      ></button>
                    </span>
                  ))}
                </div>
                
                {user.accountType === 'bookshop' && (
                  <>
                    <h4 className="mb-4 mt-5">Bookshop Settings</h4>
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3" controlId="stockQuantity">
                          <Form.Label>Stock Quantity</Form.Label>
                          <Form.Control
                            type="number"
                            placeholder="Enter stock quantity"
                            name="stockQuantity"
                            value={formData.stockQuantity}
                            onChange={onChange}
                            min="1"
                          />
                        </Form.Group>
                      </Col>
                      
                      <Col md={6}>
                        <Form.Group className="mb-3" controlId="discount">
                          <Form.Label>Discount (%)</Form.Label>
                          <Form.Control
                            type="number"
                            placeholder="Enter discount percentage"
                            name="discount"
                            value={formData.discount}
                            onChange={onChange}
                            min="0"
                            max="100"
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    
                    <h5 className="mb-3">Special Offer</h5>
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3" controlId="specialOffer.title">
                          <Form.Label>Offer Title</Form.Label>
                          <Form.Control
                            type="text"
                            placeholder="Enter offer title"
                            name="specialOffer.title"
                            value={formData.specialOffer.title}
                            onChange={onChange}
                          />
                        </Form.Group>
                      </Col>
                      
                      <Col md={6}>
                        <Form.Group className="mb-3" controlId="specialOffer.validUntil">
                          <Form.Label>Valid Until</Form.Label>
                          <Form.Control
                            type="date"
                            name="specialOffer.validUntil"
                            value={formData.specialOffer.validUntil}
                            onChange={onChange}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    
                    <Form.Group className="mb-3" controlId="specialOffer.description">
                      <Form.Label>Offer Description</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        placeholder="Enter offer description"
                        name="specialOffer.description"
                        value={formData.specialOffer.description}
                        onChange={onChange}
                      />
                    </Form.Group>
                  </>
                )}
              </Col>
              
              <Col md={4}>
                <h4 className="mb-4">Book Cover</h4>
                
                <div className="text-center mb-3">
                  {coverImage ? (
                    <img 
                      src={coverImage} 
                      alt="Book cover preview" 
                      className="img-fluid mb-3"
                      style={{ maxHeight: '300px' }}
                    />
                  ) : (
                    <div className="bg-light d-flex align-items-center justify-content-center mb-3" style={{ height: '300px' }}>
                      <FaImage size={48} className="text-muted" />
                    </div>
                  )}
                  
                  <Form.Group controlId="coverImage">
                    <Form.Label className="btn btn-outline-primary">
                      Upload Cover Image
                      <Form.Control
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="d-none"
                      />
                    </Form.Label>
                  </Form.Group>
                </div>
                
                {formData.accessPermissions.read && (
                  <>
                    <h4 className="mb-4 mt-5">Digital Copy</h4>
                    
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        label="Has digital copy"
                        name="digitalCopy.hasDigitalCopy"
                        checked={formData.digitalCopy.hasDigitalCopy}
                        onChange={onChange}
                      />
                    </Form.Group>
                    
                    {formData.digitalCopy.hasDigitalCopy && (
                      <div className="text-center mb-3">
                        {digitalFile ? (
                          <div className="alert alert-success">
                            Digital file selected
                          </div>
                        ) : (
                          <Form.Group controlId="digitalFile">
                            <Form.Label className="btn btn-outline-primary">
                              Upload Digital Copy
                              <Form.Control
                                type="file"
                                accept=".pdf,.epub"
                                onChange={handleDigitalFileUpload}
                                className="d-none"
                              />
                            </Form.Label>
                          </Form.Group>
                        )}
                      </div>
                    )}
                  </>
                )}
                
                {formData.accessPermissions.borrow && (
                  <>
                    <h4 className="mb-4 mt-5">Borrowing Terms</h4>
                    
                    <Form.Group className="mb-3" controlId="maxDuration">
                      <Form.Label>Maximum Duration (days)</Form.Label>
                      <Form.Control
                        type="number"
                        name="borrowingTerms.maxDuration"
                        value={formData.borrowingTerms.maxDuration}
                        onChange={onChange}
                        min="1"
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        label="Deposit required"
                        name="borrowingTerms.depositRequired"
                        checked={formData.borrowingTerms.depositRequired}
                        onChange={onChange}
                      />
                    </Form.Group>
                    
                    {formData.borrowingTerms.depositRequired && (
                      <Form.Group className="mb-3" controlId="depositAmount">
                        <Form.Label>Deposit Amount (৳)</Form.Label>
                        <Form.Control
                          type="number"
                          name="borrowingTerms.depositAmount"
                          value={formData.borrowingTerms.depositAmount}
                          onChange={onChange}
                          min="0"
                          step="0.01"
                        />
                      </Form.Group>
                    )}
                  </>
                )}
              </Col>
            </Row>
            
            <div className="d-flex justify-content-end mt-4">
              <Button variant="secondary" className="me-2" onClick={() => navigate('/dashboard')}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={isLoading}>
                {isLoading ? 'Creating...' : (
                  <>
                    <FaSave className="me-2" /> Create Book
                  </>
                )}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  )
}

export default CreateBookPage
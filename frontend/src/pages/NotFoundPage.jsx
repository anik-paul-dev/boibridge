import { Link } from 'react-router-dom'
import { Container, Row, Col, Card, Button } from 'react-bootstrap'
import { FaExclamationTriangle, FaHome } from 'react-icons/fa'

const NotFoundPage = () => {
  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={8}>
          <Card className="text-center border-0 shadow">
            <Card.Body className="p-5">
              <FaExclamationTriangle className="text-warning mb-4" size={64} />
              <h1 className="mb-4">404 - Page Not Found</h1>
              <p className="lead mb-4">
                The page you are looking for might have been removed, had its name changed, 
                or is temporarily unavailable.
              </p>
              <Button as={Link} to="/" variant="primary" size="lg">
                <FaHome className="me-2" /> Go to Homepage
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  )
}

export default NotFoundPage
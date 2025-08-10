import { Link } from 'react-router-dom'
import { FaFacebook, FaTwitter, FaInstagram, FaYoutube, FaBook, FaEnvelope, FaMapMarkerAlt, FaPhone } from 'react-icons/fa'

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="row">
          <div className="col-lg-4 col-md-6 mb-4 mb-lg-0">
            <h5 className="text-white mb-3">About BoiBazaar</h5>
            <p className="text-white-50">
              BoiBazaar is Bangladesh's premier community book exchange platform, connecting book lovers, 
              students, and bookshops across the country. Share, borrow, buy, and read books with our vibrant community.
            </p>
            <div className="d-flex mt-3">
              <a href="#" className="text-white me-3"><FaFacebook size={20} /></a>
              <a href="#" className="text-white me-3"><FaTwitter size={20} /></a>
              <a href="#" className="text-white me-3"><FaInstagram size={20} /></a>
              <a href="#" className="text-white"><FaYoutube size={20} /></a>
            </div>
          </div>
          
          <div className="col-lg-2 col-md-6 mb-4 mb-lg-0">
            <h5 className="text-white mb-3">Quick Links</h5>
            <ul className="list-unstyled">
              <li className="mb-2"><Link to="/" className="text-white-50">Home</Link></li>
              <li className="mb-2"><Link to="/books" className="text-white-50">Browse Books</Link></li>
              <li className="mb-2"><Link to="/book-clubs" className="text-white-50">Book Clubs</Link></li>
              <li className="mb-2"><Link to="/register" className="text-white-50">Join Us</Link></li>
              <li className="mb-2"><Link to="/login" className="text-white-50">Login</Link></li>
            </ul>
          </div>
          
          <div className="col-lg-3 col-md-6 mb-4 mb-lg-0">
            <h5 className="text-white mb-3">Popular Categories</h5>
            <ul className="list-unstyled">
              <li className="mb-2"><Link to="/books?genre=Bengali Literature" className="text-white-50">Bengali Literature</Link></li>
              <li className="mb-2"><Link to="/books?genre=English Literature" className="text-white-50">English Literature</Link></li>
              <li className="mb-2"><Link to="/books?genre=Academic" className="text-white-50">Academic Books</Link></li>
              <li className="mb-2"><Link to="/books?genre=Science Fiction" className="text-white-50">Science Fiction</Link></li>
              <li className="mb-2"><Link to="/books?genre=History" className="text-white-50">History</Link></li>
            </ul>
          </div>
          
          <div className="col-lg-3 col-md-6">
            <h5 className="text-white mb-3">Contact Us</h5>
            <ul className="list-unstyled text-white-50">
              <li className="mb-3 d-flex align-items-center">
                <FaMapMarkerAlt className="me-2" />
                <span>123, Gulshan Avenue, Dhaka-1212, Bangladesh</span>
              </li>
              <li className="mb-3 d-flex align-items-center">
                <FaEnvelope className="me-2" />
                <span>info@boibazaar.com</span>
              </li>
              <li className="mb-3 d-flex align-items-center">
                <FaPhone className="me-2" />
                <span>+880 1234 567890</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="footer-bottom mt-4 pt-3 border-top border-secondary">
          <div className="row">
            <div className="col-md-6">
              <p className="text-white-50 mb-0">
                &copy; {new Date().getFullYear()} BoiBazaar. All Rights Reserved.
              </p>
            </div>
            <div className="col-md-6 text-md-end">
              <ul className="list-inline mb-0">
                <li className="list-inline-item"><Link to="/privacy" className="text-white-50">Privacy Policy</Link></li>
                <li className="list-inline-item"><Link to="/terms" className="text-white-50">Terms of Service</Link></li>
                <li className="list-inline-item"><Link to="/faq" className="text-white-50">FAQ</Link></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
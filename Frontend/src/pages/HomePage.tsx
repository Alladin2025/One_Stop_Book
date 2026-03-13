import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/landing.css';
import '../styles/grounds.css';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  
  return (
    <>
      {/* Modern Navigation Bar - Transparent Overlay */}
      <nav className="grounds-nav nav-overlay">
        <div className="nav-container">
          <div className="nav-brand" onClick={() => navigate('/')}>
            <img src="/logo.png" alt="One Stop Book" className="nav-logo" />
          </div>
          
          {/* Desktop Menu */}
          <div className="nav-menu desktop">
            <button onClick={() => navigate('/')} className="nav-link">Home</button>
            <button onClick={() => navigate('/grounds')} className="nav-link">Grounds</button>
            <button onClick={() => navigate('/login')} className="nav-link">Login</button>
            <button onClick={() => navigate('/register')} className="nav-btn-primary">Sign Up</button>
          </div>

          {/* Mobile Menu Toggle */}
          <button className="mobile-menu-toggle">
            <i className="fas fa-bars"></i>
          </button>
        </div>
      </nav>

      {/* Hero Section with Image Background */}
      <section className="landing-hero-with-overlay">
        <div className="hero-image-background">
          <img 
            src="/wangda.jpg" 
            alt="Sports Facilities" 
            className="hero-bg-image"
          />
          <div className="hero-overlay"></div>
        </div>
        
        <div className="hero-content-overlay">
          <h1 className="landing-hero-title-overlay">
            Ground Booking Made Easy with One Stop Book
          </h1>
          <p className="landing-hero-subtitle-overlay">
            Find & book football grounds, basketball courts, and tennis courts instantly.
            Easy booking, real-time availability, and secure payments.
          </p>
          <div className="landing-hero-buttons">
            <button 
              onClick={() => navigate('/login')}
              className="landing-btn landing-btn-primary"
            >
              <i className="fas fa-sign-in-alt"></i>
              Get Started
            </button>
            <button 
              onClick={() => navigate('/grounds')}
              className="landing-btn landing-btn-secondary-white"
            >
              <i className="fas fa-map-marked-alt"></i>
              View Grounds
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="landing-features">
        <h2 className="landing-section-title">Why Choose Us?</h2>
        <p className="landing-section-subtitle">
          Experience the easiest way to book sports facilities
        </p>
        
        <div className="landing-features-grid">
          {/* Feature 1 */}
          <div className="landing-feature-card">
            <div className="landing-feature-icon">
              <i className="fas fa-bolt"></i>
            </div>
            <h3 className="landing-feature-title">Easy Booking</h3>
            <p className="landing-feature-description">
              Book your favorite ground in just a few clicks. Simple, fast, and hassle-free process.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="landing-feature-card">
            <div className="landing-feature-icon">
              <i className="fas fa-clock"></i>
            </div>
            <h3 className="landing-feature-title">Real-Time Availability</h3>
            <p className="landing-feature-description">
              Check live availability and book your preferred time slot instantly without waiting.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="landing-feature-card">
            <div className="landing-feature-icon">
              <i className="fas fa-shield-alt"></i>
            </div>
            <h3 className="landing-feature-title">Secure & Reliable</h3>
            <p className="landing-feature-description">
              Your bookings are protected with secure authentication and admin approval.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="landing-feature-card">
            <div className="landing-feature-icon">
              <i className="fas fa-mobile-alt"></i>
            </div>
            <h3 className="landing-feature-title">Mobile Friendly</h3>
            <p className="landing-feature-description">
              Book from anywhere, anytime with our fully responsive mobile-optimized platform.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="landing-how-it-works">
        <h2 className="landing-section-title">How It Works</h2>
        <p className="landing-section-subtitle">
          Get started in four simple steps
        </p>
        
        <div className="landing-steps-container">
          {/* Step 1 */}
          <div className="landing-step">
            <div className="landing-step-number">1</div>
            <h3 className="landing-step-title">Create Account</h3>
            <p className="landing-step-description">
              Sign up with your email and create your profile
            </p>
          </div>

          {/* Step 2 */}
          <div className="landing-step">
            <div className="landing-step-number">2</div>
            <h3 className="landing-step-title">Choose a Ground</h3>
            <p className="landing-step-description">
              Browse available facilities and select your favorite
            </p>
          </div>

          {/* Step 3 */}
          <div className="landing-step">
            <div className="landing-step-number">3</div>
            <h3 className="landing-step-title">Select Time Slot</h3>
            <p className="landing-step-description">
              Pick an available time that fits your schedule
            </p>
          </div>

          {/* Step 4 */}
          <div className="landing-step">
            <div className="landing-step-number">4</div>
            <h3 className="landing-step-title">Book Instantly</h3>
            <p className="landing-step-description">
              Confirm your booking and receive instant confirmation
            </p>
          </div>
        </div>

        {/* CTA Button */}
        <div className="text-center mt-12">
          <button 
            onClick={() => navigate('/register')}
            className="landing-btn landing-btn-primary hover-lift"
            style={{ fontSize: '1.25rem', padding: '1.25rem 3rem' }}
          >
            <i className="fas fa-user-plus"></i>
            Start Booking Now
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-footer-content">
          {/* Company Info */}
          <div className="landing-footer-section">
            <h3>One Stop Book</h3>
            <p>
              Your trusted platform for booking college sports facilities.
              Easy, fast, and reliable.
            </p>
            <div className="landing-footer-social">
              <button className="landing-footer-social-icon">
                <i className="fab fa-facebook-f"></i>
              </button>
              <button className="landing-footer-social-icon">
                <i className="fab fa-twitter"></i>
              </button>
              <button className="landing-footer-social-icon">
                <i className="fab fa-instagram"></i>
              </button>
              <button className="landing-footer-social-icon">
                <i className="fab fa-linkedin-in"></i>
              </button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="landing-footer-section">
            <h3>Quick Links</h3>
            <p><button onClick={() => navigate('/')}>Home</button></p>
            <p><button onClick={() => navigate('/booking')}>Browse Grounds</button></p>
            <p><button>About Us</button></p>
            <p><button>Contact</button></p>
          </div>

          {/* Legal */}
          <div className="landing-footer-section">
            <h3>Legal</h3>
            <p><button>Privacy Policy</button></p>
            <p><button>Terms of Service</button></p>
            <p><button>Cookie Policy</button></p>
            <p><button>GDPR</button></p>
          </div>

          {/* Contact */}
          <div className="landing-footer-section">
            <h3>Contact Us</h3>
            <p><i className="fas fa-envelope mr-2"></i> info@onestopbook.com</p>
            <p><i className="fas fa-phone mr-2"></i> +975 1234567</p>
            <p><i className="fas fa-map-marker-alt mr-2"></i> Thimphu, Bhutan</p>
          </div>
        </div>

        <div className="landing-footer-bottom">
          <p>&copy; 2025 One Stop Book. All rights reserved. Made with ❤️ for students.</p>
        </div>
      </footer>
    </>
  );
};

export default HomePage;
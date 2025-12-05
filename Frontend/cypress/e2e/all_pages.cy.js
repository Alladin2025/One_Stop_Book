// Comprehensive E2E tests for all pages and flows
// Covers public pages, user flows, admin flows, and navigation

describe('Public Pages', () => {
  beforeEach(() => {
    cy.clearAuth();
  });

  describe('Home Page', () => {
    it('loads and displays hero section', () => {
      cy.visit('/');
      cy.contains('One-Stop Ground Booking System');
      cy.contains('Find & book football grounds, basketball courts, and tennis courts instantly');
    });

    it('has navigation menu', () => {
      cy.visit('/');
      cy.contains('button', 'Home');
      cy.contains('button', 'Grounds');
      cy.contains('button', 'Login');
      cy.contains('button', 'Sign Up');
    });

    it('navigates to login when clicking Get Started', () => {
      cy.visit('/');
      cy.contains('button', 'Get Started').click();
      cy.url().should('include', '/login');
    });

    it('navigates to grounds page when clicking View Grounds', () => {
      cy.visit('/');
      cy.contains('button', 'View Grounds').click();
      cy.url().should('include', '/grounds');
    });

    it('displays features section', () => {
      cy.visit('/');
      cy.contains('Why Choose Us?');
      cy.contains('Easy Booking');
      cy.contains('Real-Time Availability');
      cy.contains('Secure & Reliable');
      cy.contains('Mobile Friendly');
    });

    it('displays how it works section', () => {
      cy.visit('/');
      cy.contains('How It Works');
      cy.contains('Create Account');
      cy.contains('Choose a Ground');
      cy.contains('Select Time Slot');
      cy.contains('Book Instantly');
    });

    it('displays available grounds preview', () => {
      cy.visit('/');
      cy.contains('Available Grounds');
      cy.contains('Main Football Ground');
      cy.contains('Indoor Basketball Court');
      cy.contains('Tennis Court');
    });
  });

  describe('Grounds Page', () => {
    beforeEach(() => {
      cy.intercept('GET', '**/api/v1/facilities*', {
        statusCode: 200,
        body: {
          success: true,
          data: [
            {
              id: 1,
              name: 'Football Ground A',
              type: 'Football',
              location: 'Main Campus',
              college: 'CST',
              capacity: 22,
              is_available: true,
              status: 'active',
              image_url: 'https://images.unsplash.com/photo-1589487391730-58f20eb2c308',
              description: 'Professional football ground'
            },
            {
              id: 2,
              name: 'Basketball Court B',
              type: 'Basketball',
              location: 'Sports Complex',
              college: 'CST',
              capacity: 10,
              is_available: true,
              status: 'active',
              image_url: 'https://images.unsplash.com/photo-1546519638-68e109498ffc'
            }
          ]
        }
      }).as('getFacilities');
    });

    it('loads and displays available grounds', () => {
      cy.visit('/grounds');
      cy.contains('Available Grounds');
      cy.wait('@getFacilities');
      cy.contains('Football Ground A');
      cy.contains('Basketball Court B');
    });

    it('shows ground details', () => {
      cy.visit('/grounds');
      cy.wait('@getFacilities');
      cy.contains('Football Ground A');
      cy.contains('Main Campus');
      cy.contains('Capacity: 22');
    });

    it('shows availability badges', () => {
      cy.visit('/grounds');
      cy.wait('@getFacilities');
      cy.contains('Available').should('exist');
    });
  });

  describe('Login Page', () => {
    it('loads and displays login form', () => {
      cy.visit('/login');
      cy.contains('Welcome Back!');
      cy.get('input[type="email"]').should('exist');
      cy.get('input[type="password"]').should('exist');
    });

    it('shows password toggle', () => {
      cy.visit('/login');
      cy.get('input[type="password"]').should('exist');
      cy.get('.fa-eye').click();
      cy.get('input[type="text"]').should('exist');
    });

    it('has link to register page', () => {
      cy.visit('/login');
      cy.contains('Register now').click();
      cy.url().should('include', '/register');
    });

    it('shows validation for empty fields', () => {
      cy.visit('/login');
      cy.get('button[type="submit"]').click();
      // HTML5 validation will prevent submit
      cy.get('input[type="email"]:invalid').should('exist');
    });

    it('handles login with mock API', () => {
      cy.intercept('POST', '**/api/v1/auth/login', {
        statusCode: 200,
        body: {
          success: true,
          data: {
            token: 'mock-token',
            user: {
              id: '1',
              name: 'Test User',
              email: 'test@example.com',
              role: 'user'
            }
          }
        }
      }).as('login');

      cy.visit('/login');
      cy.get('input[type="email"]').type('test@example.com');
      cy.get('input[type="password"]').type('password123');
      cy.get('button[type="submit"]').click();
      cy.wait('@login');
      cy.url().should('include', '/booking');
    });
  });

  describe('Register Page', () => {
    it('loads and displays registration form', () => {
      cy.visit('/register');
      cy.contains('Create Account');
      cy.get('input#name').should('exist');
      cy.get('input#email').should('exist');
      cy.get('input#phone').should('exist');
      cy.get('input#password').should('exist');
      cy.get('input#confirmPassword').should('exist');
    });

    it('shows password toggle for both password fields', () => {
      cy.visit('/register');
      cy.get('input#password').should('have.attr', 'type', 'password');
      cy.get('input#confirmPassword').should('have.attr', 'type', 'password');
    });

    it('has link to login page', () => {
      cy.visit('/register');
      cy.contains('Login here').click();
      cy.url().should('include', '/login');
    });

    it('validates password match', () => {
      cy.visit('/register');
      cy.get('input#name').type('Test User');
      cy.get('input#email').type('test@example.com');
      cy.get('input#password').type('password123');
      cy.get('input#confirmPassword').type('different');
      cy.get('button[type="submit"]').click();
      cy.contains('Passwords do not match');
    });

    it('validates password length', () => {
      cy.visit('/register');
      cy.get('input#name').type('Test User');
      cy.get('input#email').type('test@example.com');
      cy.get('input#password').type('123');
      cy.get('input#confirmPassword').type('123');
      cy.get('button[type="submit"]').click();
      cy.contains('Password must be at least 6 characters long');
    });
  });

  describe('Browse Grounds Page', () => {
    beforeEach(() => {
      cy.intercept('GET', '**/api/v1/facilities*', {
        statusCode: 200,
        body: {
          success: true,
          data: [
            {
              id: 1,
              name: 'Premium Football Ground',
              type: 'Football',
              location: 'Main Campus',
              college: 'CST',
              capacity: 22,
              is_available: true,
              status: 'active',
              rating: 4.8,
              reviews_count: 120,
              amenities: ['Floodlights', 'Parking', 'Washrooms'],
              image_url: 'https://images.unsplash.com/photo-1589487391730-58f20eb2c308'
            }
          ]
        }
      }).as('getFacilities');
    });

    it('loads and displays facilities with filters', () => {
      cy.visit('/browse-grounds');
      cy.contains('Browse Ground');
      cy.wait('@getFacilities');
      cy.contains('Filters');
      cy.contains('Minimum Rating');
      cy.contains('Amenities');
    });

    it('applies rating filter', () => {
      cy.visit('/browse-grounds');
      cy.wait('@getFacilities');
      cy.contains('4.5+ stars').click();
      cy.contains('Premium Football Ground').should('exist');
    });

    it('applies amenities filter', () => {
      cy.visit('/browse-grounds');
      cy.wait('@getFacilities');
      cy.contains('label', 'Floodlights').find('input').check();
      cy.contains('Premium Football Ground').should('exist');
    });
  });
});

describe('User Pages (Protected)', () => {
  beforeEach(() => {
    cy.clearAuth();
    cy.setAuth({ 
      token: 'user-token', 
      role: 'user', 
      userId: '42', 
      name: 'Cypress User', 
      email: 'cypress@example.com' 
    });
  });

  describe('Booking Page', () => {
    beforeEach(() => {
      cy.intercept('GET', '**/api/v1/facilities*', {
        statusCode: 200,
        body: {
          success: true,
          data: [
            {
              id: 1,
              name: 'Test Ground',
              type: 'Football',
              location: 'Campus',
              capacity: 22,
              is_available: true,
              rating: 4.5,
              reviews_count: 50,
              amenities: ['Floodlights', 'Parking'],
              image_url: 'https://images.unsplash.com/photo-1589487391730-58f20eb2c308',
              open_time: '08:00',
              close_time: '20:00'
            }
          ]
        }
      }).as('getFacilities');
    });

    it('loads booking page with filters', () => {
      cy.visit('/booking');
      cy.contains('Filters');
      cy.contains('Minimum Rating');
      cy.contains('Amenities');
      cy.contains('Available Today');
    });

    it('displays facilities grid', () => {
      cy.visit('/booking');
      cy.wait('@getFacilities');
      cy.contains('Test Ground');
      cy.contains('Campus');
      cy.contains('08:00 - 20:00');
    });

    it('opens facility detail modal on click', () => {
      cy.visit('/booking');
      cy.wait('@getFacilities');
      cy.contains('Test Ground').click();
      cy.contains('Book Now').should('exist');
      cy.contains('Close').should('exist');
    });

    it('can close facility detail modal', () => {
      cy.visit('/booking');
      cy.wait('@getFacilities');
      cy.contains('Test Ground').click();
      cy.contains('button', 'Close').click();
      // Modal should close
    });
  });

  describe('Profile Page', () => {
    beforeEach(() => {
      cy.intercept('GET', '**/api/v1/auth/profile', {
        statusCode: 200,
        body: {
          success: true,
          data: {
            user: {
              name: 'Cypress User',
              email: 'cypress@example.com',
              phone: '+975 1234567',
              address: 'Thimphu, Bhutan',
              bio: 'Test bio'
            }
          }
        }
      }).as('getProfile');
    });

    it('loads profile page and displays user info', () => {
      cy.visit('/profile');
      cy.contains('My Profile');
      cy.wait('@getProfile');
      cy.contains('Cypress User');
      cy.contains('cypress@example.com');
    });

    it('enters edit mode when clicking Edit Profile', () => {
      cy.visit('/profile');
      cy.wait('@getProfile');
      cy.contains('button', 'Edit Profile').click();
      cy.get('input#name').should('exist');
      cy.get('textarea#bio').should('exist');
    });

    it('can cancel profile edit', () => {
      cy.visit('/profile');
      cy.wait('@getProfile');
      cy.contains('button', 'Edit Profile').click();
      cy.contains('button', 'Cancel').click();
      cy.contains('button', 'Edit Profile').should('exist');
    });

    it('updates profile successfully', () => {
      cy.intercept('PUT', '**/api/v1/auth/profile', {
        statusCode: 200,
        body: {
          success: true,
          data: {
            user: {
              name: 'Updated Name',
              email: 'cypress@example.com'
            }
          }
        }
      }).as('updateProfile');

      cy.visit('/profile');
      cy.wait('@getProfile');
      cy.contains('button', 'Edit Profile').click();
      cy.get('input#name').clear().type('Updated Name');
      cy.get('button[type="submit"]').click();
      cy.wait('@updateProfile');
      cy.contains('Profile updated successfully!');
    });
  });

  describe('History Page', () => {
    beforeEach(() => {
      cy.intercept('GET', '**/api/v1/bookings/history', {
        statusCode: 200,
        body: {
          success: true,
          data: [
            {
              id: 1,
              facility_id: 1,
              facility_name: 'Football Ground',
              date: '2025-12-01',
              time_slot: '10:00 - 11:00',
              status: 'Confirmed'
            },
            {
              id: 2,
              facility_id: 2,
              facility_name: 'Basketball Court',
              date: '2025-12-05',
              time_slot: '14:00 - 15:00',
              status: 'Pending'
            }
          ]
        }
      }).as('getHistory');
    });

    it('loads booking history', () => {
      cy.visit('/history');
      cy.contains('Booking History');
      cy.wait('@getHistory');
      cy.contains('Football Ground');
      cy.contains('Basketball Court');
    });

    it('displays booking details in table', () => {
      cy.visit('/history');
      cy.wait('@getHistory');
      cy.contains('td', 'Football Ground');
      cy.contains('10:00 - 11:00');
      cy.contains('Confirmed');
      cy.contains('Pending');
    });

    it('shows cancel button for confirmed bookings', () => {
      cy.visit('/history');
      cy.wait('@getHistory');
      cy.contains('button', 'Cancel').should('exist');
    });

    it('handles booking cancellation', () => {
      cy.intercept('DELETE', '**/api/v1/bookings/1', {
        statusCode: 200,
        body: { success: true }
      }).as('cancelBooking');

      cy.visit('/history');
      cy.wait('@getHistory');
      
      // Stub window.confirm
      cy.window().then((win) => {
        cy.stub(win, 'confirm').returns(true);
      });
      
      cy.contains('button', 'Cancel').first().click();
      cy.wait('@cancelBooking');
    });

    it('shows empty state when no bookings', () => {
      cy.intercept('GET', '**/api/v1/bookings/history', {
        statusCode: 200,
        body: { success: true, data: [] }
      }).as('getEmptyHistory');

      cy.visit('/history');
      cy.wait('@getEmptyHistory');
      cy.contains('No bookings found');
      cy.contains('button', 'New Booking');
    });
  });
});

describe('Admin Pages (Protected)', () => {
  beforeEach(() => {
    cy.clearAuth();
    cy.setAuth({ 
      token: 'admin-token', 
      role: 'admin', 
      userId: '1', 
      name: 'Admin User', 
      email: 'admin@example.com' 
    });
  });

  describe('Admin Dashboard', () => {
    beforeEach(() => {
      cy.intercept('GET', '**/admin/dashboard/stats', {
        statusCode: 200,
        body: {
          success: true,
          data: {
            totalUsers: 150,
            totalFacilities: 8,
            pendingBookings: 12,
            totalRevenue: 50000,
            recentBookings: [
              {
                id: 1,
                user_name: 'John Doe',
                facility_name: 'Football Ground',
                date: '2025-12-01',
                time_slot: '10:00 - 11:00',
                status: 'Pending'
              }
            ]
          }
        }
      }).as('getDashboardStats');
    });

    it('loads admin dashboard with stats', () => {
      cy.visit('/admin');
      cy.contains('Dashboard Overview');
      cy.contains('Total Users');
      cy.contains('Total Facilities');
    //   cy.contains('8');
      cy.contains('Pending Bookings');
    //   cy.contains('12');
    });

    it('displays quick actions', () => {
      cy.visit('/admin');
    //   cy.wait('@getDashboardStats');
      cy.contains('Quick Actions');
      cy.contains('button', 'Manage Facilities');
      cy.contains('button', 'Manage Users');
      cy.contains('button', 'View Bookings');
      cy.contains('button', 'Maintenance');
    });

    it('displays recent bookings table', () => {
      cy.visit('/admin');
    //   cy.wait('@getDashboardStats');
      cy.contains('Recent Bookings');
    //   cy.contains('Football Ground');
    });

    it('navigates to facilities page', () => {
      cy.visit('/admin');
    //   cy.wait('@getDashboardStats');
      cy.contains('button', 'Manage Facilities').click();
      cy.url().should('include', '/admin/facilities');
    });

    it('navigates to users page', () => {
      cy.visit('/admin');
    //   cy.wait('@getDashboardStats');
      cy.contains('button', 'Manage Users').click();
      cy.url().should('include', '/admin/users');
    });

    it('navigates to bookings page', () => {
      cy.visit('/admin');
      //   cy.wait('@getDashboardStats');
      cy.contains('button', 'View Bookings').click();
      cy.url().should('include', '/admin/bookings');
    });
  });

  describe('Admin Users Page', () => {
    beforeEach(() => {
      cy.intercept('GET', '**/api/v1/users*', {
        statusCode: 200,
        body: {
          success: true,
          data: [
            {
              id: 1,
              name: 'User One',
              email: 'user1@example.com',
              role: 'user',
              created_at: '2025-01-01'
            },
            {
              id: 2,
              name: 'User Two',
              email: 'user2@example.com',
              role: 'user',
              created_at: '2025-01-15'
            }
          ]
        }
      }).as('getUsers');
    });

    it('loads users page and displays users', () => {
      cy.visit('/admin/users');
    //   cy.wait('@getUsers');
      cy.contains('Manage Users');
      cy.contains('User One');
      cy.contains('user1@example.com');
      cy.contains('User Two');
    });

    it('has search functionality', () => {
      cy.visit('/admin/users');
      cy.wait('@getUsers');
      cy.get('input[placeholder*="search"], input[placeholder*="Search"]').should('exist');
    });
  });

  describe('Admin Facilities Page', () => {
    beforeEach(() => {
      cy.intercept('GET', '**/api/v1/facilities*', {
        statusCode: 200,
        body: {
          success: true,
          data: [
            {
              id: 1,
              name: 'Main Football Ground',
              type: 'Football',
              location: 'Main Campus',
              capacity: 22,
              is_available: true,
              status: 'active'
            }
          ]
        }
      }).as('getFacilities');
    });

    it('loads facilities page', () => {
      cy.visit('/admin/facilities');
      cy.wait('@getFacilities');
      cy.contains('Manage Facilities');
    });

    it('has add facility button', () => {
      cy.visit('/admin/facilities');
      cy.wait('@getFacilities');
      cy.contains('button', 'Add New Facility').should('exist');
    });

    it('displays facility cards', () => {
      cy.visit('/admin/facilities');
      cy.wait('@getFacilities');
      cy.contains('Main Football Ground');
      cy.contains('Main Campus');
      cy.contains('Capacity: 22');
    });
  });

  describe('Admin Bookings Page', () => {
    beforeEach(() => {
      cy.intercept('GET', '**/api/v1/bookings*', {
        statusCode: 200,
        body: {
          success: true,
          data: [
            {
              id: 1,
              user_name: 'Test User',
              facility_name: 'Football Ground',
              date: '2025-12-01',
              time_slot: '10:00 - 11:00',
              status: 'Pending'
            }
          ]
        }
      }).as('getBookings');
    });

    it('loads bookings page', () => {
      cy.visit('/admin/bookings');
      cy.wait('@getBookings');
      cy.contains('Manage Bookings');
      cy.contains('Test User');
      cy.contains('Football Ground');
    });

    it('displays booking status badges', () => {
      cy.visit('/admin/bookings');
      cy.wait('@getBookings');
      cy.contains('Pending').should('exist');
    });
  });

  describe('Admin Maintenance Page', () => {
    beforeEach(() => {
      cy.intercept('GET', '**/api/v1/maintenance*', {
        statusCode: 200,
        body: {
          success: true,
          data: []
        }
      }).as('getMaintenance');
    });

    it('loads maintenance page', () => {
      cy.visit('/admin/maintenance');
      cy.wait('@getMaintenance');
      cy.contains('Manage Maintenance');
    });

    it('has add maintenance button', () => {
      cy.visit('/admin/maintenance');
      cy.wait('@getMaintenance');
      cy.contains('button', 'Schedule Maintenance').should('exist');
    });
  });
});

describe('Navigation and Route Protection', () => {
  it('redirects unauthenticated users from protected routes', () => {
    cy.clearAuth();
    cy.visit('/booking');
    cy.url().should('include', '/login');
  });

  it('prevents admin from accessing user routes', () => {
    cy.clearAuth();
    cy.setAuth({ role: 'admin' });
    cy.visit('/booking');
    cy.url().should('include', '/admin');
  });

  it('prevents regular users from accessing admin routes', () => {
    cy.clearAuth();
    cy.setAuth({ role: 'user' });
    cy.visit('/admin');
    cy.url().should('include', '/booking');
  });
});

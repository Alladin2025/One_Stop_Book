// Complete User Flow Tests - Registration to Booking to Cancellation

describe('User Journey - Complete Flows', () => {
  beforeEach(() => {
    cy.clearAuth();
  });

  describe('Registration Flow', () => {
    it('completes full registration process', () => {
      cy.intercept('POST', '**/api/v1/auth/register', {
        statusCode: 200,
        body: {
          success: true,
          message: 'Registration successful'
        }
      }).as('register');

      cy.visit('/register');
      cy.get('input#name').type('New User');
      cy.get('input#email').type('newuser@example.com');
      cy.get('input#phone').type('+975 12345678');
      cy.get('input#password').type('password123');
      cy.get('input#confirmPassword').type('password123');
      cy.get('button[type="submit"]').click();
      
      cy.wait('@register');
      cy.contains('Account created successfully');
    });

    it('shows all validation errors', () => {
      cy.visit('/register');
      cy.get('input#name').type('Test');
      cy.get('input#email').type('test@test.com');
      cy.get('input#password').type('123');
      cy.get('input#confirmPassword').type('456');
      cy.get('button[type="submit"]').click();
      
      cy.contains('Passwords do not match');
    });
  });

  describe('Login to Dashboard Flow', () => {
    it('logs in and redirects to booking page for regular user', () => {
      cy.intercept('POST', '**/api/v1/auth/login', {
        statusCode: 200,
        body: {
          success: true,
          data: {
            token: 'user-token-123',
            user: {
              id: '10',
              name: 'Regular User',
              email: 'user@test.com',
              role: 'user'
            }
          }
        }
      }).as('login');

      cy.intercept('GET', '**/api/v1/facilities*', {
        statusCode: 200,
        body: { success: true, data: [] }
      }).as('getFacilities');

      cy.visit('/login');
      cy.get('input[type="email"]').type('user@test.com');
      cy.get('input[type="password"]').type('password');
      cy.get('button[type="submit"]').click();
      
      cy.wait('@login');
      cy.url().should('include', '/booking');
    });

    it('logs in and redirects to admin dashboard for admin', () => {
      cy.intercept('POST', '**/api/v1/auth/login', {
        statusCode: 200,
        body: {
          success: true,
          data: {
            token: 'admin-token-123',
            user: {
              id: '1',
              name: 'Admin User',
              email: 'admin@test.com',
              role: 'admin'
            }
          }
        }
      }).as('login');

      cy.visit('/login');
      cy.get('input[type="email"]').type('admin@test.com');
      cy.get('input[type="password"]').type('admin123');
      cy.get('button[type="submit"]').click();
      
      cy.wait('@login');
      cy.url().should('include', '/admin');
    });
  });

  describe('Complete Booking Flow', () => {
    beforeEach(() => {
      cy.setAuth({ role: 'user', name: 'Test User', email: 'test@example.com' });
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
              amenities: ['Floodlights'],
              image_url: 'https://example.com/image.jpg',
              open_time: '08:00',
              close_time: '20:00'
            }
          ]
        }
      }).as('getFacilities');
    });

    it('browses facilities, views details, and opens booking calendar', () => {
      cy.visit('/booking');
      cy.wait('@getFacilities');
      
      // Browse and select facility
      cy.contains('Test Ground').click();
      cy.contains('button', 'Book Now').should('exist');
      cy.contains('button', 'Book Now').click();
      
      // Should show calendar
      cy.contains('Book Test Ground').should('exist');
    });

    it('applies filters to search facilities', () => {
      cy.visit('/booking');
      cy.wait('@getFacilities');
      
      // Apply rating filter
      cy.contains('4+ stars').click();
      cy.contains('Test Ground').should('exist');
      
      // Apply amenity filter
      cy.contains('label', 'Floodlights').find('input').check();
      cy.contains('Test Ground').should('exist');
    });
  });

  describe('Booking History and Cancellation Flow', () => {
    beforeEach(() => {
      cy.setAuth({ role: 'user' });
      cy.intercept('GET', '**/api/v1/bookings/history', {
        statusCode: 200,
        body: {
          success: true,
          data: [
            {
              id: 100,
              facility_name: 'Test Ground',
              date: '2025-12-15',
              time_slot: '10:00 - 11:00',
              status: 'Confirmed'
            }
          ]
        }
      }).as('getHistory');
    });

    it('views booking history and cancels a booking', () => {
      cy.intercept('DELETE', '**/api/v1/bookings/100', {
        statusCode: 200,
        body: { success: true }
      }).as('cancelBooking');

      cy.visit('/history');
      cy.wait('@getHistory');
      
      cy.contains('Test Ground');
      cy.contains('Confirmed');
      
      // Stub confirm dialog
      cy.window().then((win) => {
        cy.stub(win, 'confirm').returns(true);
      });
      
      cy.contains('button', 'Cancel').click();
      cy.wait('@cancelBooking');
    });
  });

  describe('Profile Update Flow', () => {
    beforeEach(() => {
      cy.setAuth({ role: 'user', name: 'John Doe', email: 'john@example.com' });
      cy.intercept('GET', '**/api/v1/auth/profile', {
        statusCode: 200,
        body: {
          success: true,
          data: {
            user: {
              name: 'John Doe',
              email: 'john@example.com',
              phone: '+975 123456',
              bio: 'Original bio'
            }
          }
        }
      }).as('getProfile');
    });

    it('edits and updates profile information', () => {
      cy.intercept('PUT', '**/api/v1/auth/profile', {
        statusCode: 200,
        body: {
          success: true,
          data: {
            user: {
              name: 'John Updated',
              email: 'john@example.com',
              bio: 'Updated bio'
            }
          }
        }
      }).as('updateProfile');

      cy.visit('/profile');
      cy.wait('@getProfile');
      
      cy.contains('button', 'Edit Profile').click();
      cy.get('input#name').clear().type('John Updated');
      cy.get('textarea#bio').clear().type('Updated bio');
      cy.get('button[type="submit"]').click();
      
      cy.wait('@updateProfile');
      cy.contains('Profile updated successfully');
    });
  });
});

describe('Admin Workflows', () => {
  beforeEach(() => {
    cy.clearAuth();
    cy.setAuth({ role: 'admin', name: 'Admin', email: 'admin@test.com' });
  });

  describe('Facility Management Flow', () => {
    beforeEach(() => {
      cy.intercept('GET', '**/api/v1/facilities*', {
        statusCode: 200,
        body: {
          success: true,
          data: [
            {
              id: 1,
              name: 'Existing Ground',
              type: 'Football',
              location: 'Campus',
              capacity: 22,
              is_available: true,
              status: 'active'
            }
          ]
        }
      }).as('getFacilities');
    });

    it('views facility list', () => {
      cy.visit('/admin/facilities');
      cy.wait('@getFacilities');
      cy.contains('Existing Ground');
      cy.contains('Campus');
    });

    it('has add facility button visible', () => {
      cy.visit('/admin/facilities');
      cy.wait('@getFacilities');
      cy.contains('button', 'Add New Facility').should('be.visible');
    });
  });

  describe('User Management Flow', () => {
    beforeEach(() => {
      cy.intercept('GET', '**/api/v1/users*', {
        statusCode: 200,
        body: {
          success: true,
          data: [
            {
              id: 5,
              name: 'Test User',
              email: 'test@example.com',
              role: 'user',
              is_active: true,
              created_at: '2025-01-01'
            }
          ]
        }
      }).as('getUsers');
    });

    it('views and searches users', () => {
      cy.visit('/admin/users');
      cy.wait('@getUsers');
      cy.contains('Test User');
      cy.contains('test@example.com');
    });
  });

  describe('Booking Management Flow', () => {
    beforeEach(() => {
      cy.intercept('GET', '**/api/v1/bookings*', {
        statusCode: 200,
        body: {
          success: true,
          data: [
            {
              id: 1,
              user_name: 'Customer',
              facility_name: 'Ground A',
              date: '2025-12-01',
              time_slot: '14:00 - 15:00',
              status: 'Pending'
            }
          ]
        }
      }).as('getBookings');
    });

    it('views pending bookings', () => {
      cy.visit('/admin/bookings');
      cy.wait('@getBookings');
      cy.contains('Customer');
      cy.contains('Ground A');
      cy.contains('Pending');
    });
  });
});

describe('Navigation Tests', () => {
  describe('Public Navigation', () => {
    beforeEach(() => {
      cy.clearAuth();
    });

    it('navigates through public pages using menu', () => {
      cy.visit('/');
      cy.contains('button', 'Grounds').click();
      cy.url().should('include', '/grounds');
      
      cy.contains('button', 'Login').click();
      cy.url().should('include', '/login');
    });

    it('navigates from login to register and back', () => {
      cy.visit('/login');
      cy.contains('Register now').click();
      cy.url().should('include', '/register');
      
      cy.contains('Login here').click();
      cy.url().should('include', '/login');
    });
  });

  describe('User Navigation', () => {
    beforeEach(() => {
      cy.setAuth({ role: 'user' });
      cy.intercept('GET', '**/api/v1/facilities*', { body: { success: true, data: [] } });
      cy.intercept('GET', '**/api/v1/bookings/history', { body: { success: true, data: [] } });
      cy.intercept('GET', '**/api/v1/auth/profile', { 
        body: { 
          success: true, 
          data: { user: { name: 'Test', email: 'test@test.com' } } 
        } 
      });
    });

    it('navigates between user pages via menu', () => {
      cy.visit('/booking');
      cy.contains('a, button', 'History').click();
      cy.url().should('include', '/history');
      
      cy.contains('a, button', 'Profile').click();
      cy.url().should('include', '/profile');
    });
  });

  describe('Admin Navigation', () => {
    beforeEach(() => {
      cy.setAuth({ role: 'admin' });
      cy.intercept('GET', '**/admin/dashboard/stats', {
        body: {
          success: true,
          data: {
            totalUsers: 10,
            totalFacilities: 5,
            pendingBookings: 3,
            recentBookings: []
          }
        }
      });
    });

    it('navigates between admin pages using sidebar', () => {
      cy.visit('/admin');
      cy.contains('a, button', 'Users').click();
      cy.url().should('include', '/admin/users');
    });
  });
});

describe('Error Handling', () => {
  beforeEach(() => {
    cy.clearAuth();
  });

  it('handles login error gracefully', () => {
    cy.intercept('POST', '**/api/v1/auth/login', {
      statusCode: 401,
      body: {
        success: false,
        message: 'Invalid credentials'
      }
    }).as('loginFail');

    cy.visit('/login');
    cy.get('input[type="email"]').type('wrong@example.com');
    cy.get('input[type="password"]').type('wrongpass');
    cy.get('button[type="submit"]').click();
    
    cy.wait('@loginFail');
    cy.contains('Invalid credentials');
  });

  it('handles network errors on booking page', () => {
    cy.setAuth({ role: 'user' });
    cy.intercept('GET', '**/api/v1/facilities*', {
      statusCode: 500,
      body: { success: false, message: 'Server error' }
    }).as('facilitiesError');

    cy.visit('/booking');
    // Page should still render without crashing
    cy.contains('Filters').should('exist');
  });
});

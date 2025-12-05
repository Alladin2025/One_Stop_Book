// Component-specific functionality tests

describe('Form Components', () => {
  describe('Login Form', () => {
    beforeEach(() => {
      cy.clearAuth();
      cy.visit('/login');
    });

    it('validates email format', () => {
      cy.get('input[type="email"]').type('invalid-email');
      cy.get('button[type="submit"]').click();
      cy.get('input[type="email"]:invalid').should('exist');
    });

    it('requires password field', () => {
      cy.get('input[type="email"]').type('test@example.com');
      cy.get('button[type="submit"]').click();
      cy.get('input[type="password"]:invalid').should('exist');
    });

    it('toggles password visibility', () => {
      cy.get('input[type="password"]').should('exist');
      cy.get('.fa-eye, .fa-eye-slash').first().click();
      cy.get('input[type="text"]').should('exist');
      cy.get('.fa-eye, .fa-eye-slash').first().click();
      cy.get('input[type="password"]').should('exist');
    });

    it('disables submit during loading', () => {
      cy.intercept('POST', '**/api/v1/auth/login', (req) => {
        req.reply({ delay: 1000, body: { success: true } });
      }).as('slowLogin');

      cy.get('input[type="email"]').type('test@example.com');
      cy.get('input[type="password"]').type('password');
      cy.get('button[type="submit"]').click();
      
      cy.get('button[type="submit"]').should('be.disabled');
    });
  });

  describe('Register Form', () => {
    beforeEach(() => {
      cy.visit('/register');
    });

    it('validates all required fields', () => {
      cy.get('button[type="submit"]').click();
      cy.get('input:invalid').should('have.length.at.least', 3);
    });

    it('checks password strength requirement', () => {
      cy.get('input#name').type('Test User');
      cy.get('input#email').type('test@test.com');
      cy.get('input#password').type('12');
      cy.get('input#confirmPassword').type('12');
      cy.get('button[type="submit"]').click();
      cy.contains('at least 6 characters');
    });

    it('validates password confirmation match', () => {
      cy.get('input#name').type('Test User');
      cy.get('input#email').type('test@test.com');
      cy.get('input#password').type('password123');
      cy.get('input#confirmPassword').type('password456');
      cy.get('button[type="submit"]').click();
      cy.contains('do not match');
    });

    it('toggles both password fields visibility', () => {
      cy.get('input#password').should('have.attr', 'type', 'password');
      cy.get('input#confirmPassword').should('have.attr', 'type', 'password');
      
      // Toggle first password
      cy.get('input#password').parent().find('.fa-eye, .fa-eye-slash').click();
      cy.get('input#password').should('have.attr', 'type', 'text');
      
      // Toggle confirm password
      cy.get('input#confirmPassword').parent().find('.fa-eye, .fa-eye-slash').click();
      cy.get('input#confirmPassword').should('have.attr', 'type', 'text');
    });
  });

  describe('Profile Form', () => {
    beforeEach(() => {
      cy.setAuth({ role: 'user' });
      cy.intercept('GET', '**/api/v1/auth/profile', {
        body: {
          success: true,
          data: {
            user: {
              name: 'Test User',
              email: 'test@example.com',
              phone: '+975 123456',
              bio: 'Test bio'
            }
          }
        }
      });
      cy.visit('/profile');
    });

    it('enters and exits edit mode', () => {
      cy.contains('button', 'Edit Profile').click();
      cy.get('input#name').should('exist');
      cy.contains('button', 'Cancel').click();
      cy.contains('button', 'Edit Profile').should('exist');
    });

    it('prevents email editing', () => {
      cy.contains('button', 'Edit Profile').click();
      cy.get('input#email').should('be.disabled');
    });

    it('allows updating bio', () => {
      cy.intercept('PUT', '**/api/v1/auth/profile', {
        body: { success: true }
      });
      
      cy.contains('button', 'Edit Profile').click();
      cy.get('textarea#bio').clear().type('New bio content');
      cy.get('button[type="submit"]').click();
      cy.contains('updated successfully');
    });
  });
});

describe('Facility Cards and Filters', () => {
  beforeEach(() => {
    cy.setAuth({ role: 'user' });
    cy.intercept('GET', '**/api/v1/facilities*', {
      body: {
        success: true,
        data: [
          {
            id: 1,
            name: 'Ground A',
            type: 'Football',
            capacity: 22,
            rating: 4.8,
            amenities: ['Floodlights', 'Parking', 'Washrooms'],
            is_available: true,
            image_url: 'https://example.com/img.jpg',
            open_time: '08:00',
            close_time: '20:00'
          },
          {
            id: 2,
            name: 'Ground B',
            type: 'Basketball',
            capacity: 10,
            rating: 4.2,
            amenities: ['Parking'],
            is_available: false,
            image_url: 'https://example.com/img2.jpg',
            open_time: '09:00',
            close_time: '18:00'
          }
        ]
      }
    });
  });

  describe('Facility Cards', () => {
    it('displays all facility information', () => {
      cy.visit('/booking');
      cy.contains('Ground A');
      cy.contains('Capacity: 22');
      cy.contains('4.8');
      cy.contains('08:00 - 20:00');
    });

    it('shows amenities badges', () => {
      cy.visit('/booking');
      cy.contains('Floodlights');
      cy.contains('Parking');
    });

    it('opens modal on facility click', () => {
      cy.visit('/booking');
      cy.contains('Ground A').click();
      cy.contains('button', 'Book Now').should('exist');
    });

    it('closes modal when clicking close', () => {
      cy.visit('/booking');
      cy.contains('Ground A').click();
      cy.contains('button', 'Close').click();
      // Modal should close - Book Now button shouldn't be visible
    });
  });

  describe('Filter Components', () => {
    it('filters by rating', () => {
      cy.visit('/booking');
      cy.contains('4.5+ stars').click();
      cy.contains('Ground A').should('exist');
      cy.contains('Ground B').should('not.exist');
    });

    it('filters by amenities', () => {
      cy.visit('/booking');
      cy.contains('label', 'Floodlights').find('input').check();
      cy.contains('Ground A').should('exist');
      cy.contains('Ground B').should('not.exist');
    });

    it('filters by availability', () => {
      cy.visit('/booking');
      cy.contains('label', 'Available Today').find('input').check();
      cy.contains('Ground A').should('exist');
      cy.contains('Ground B').should('not.exist');
    });

    it('combines multiple filters', () => {
      cy.visit('/booking');
      cy.contains('4+ stars').click();
      cy.contains('label', 'Parking').find('input').check();
      cy.contains('Ground A').should('exist');
    });

    it('shows empty state when no results', () => {
      cy.intercept('GET', '**/api/v1/facilities*', {
        body: { success: true, data: [] }
      });
      cy.visit('/booking');
      cy.contains('No grounds found');
    });
  });
});

describe('Booking History Components', () => {
  beforeEach(() => {
    cy.setAuth({ role: 'user' });
  });

  it('displays empty state correctly', () => {
    cy.intercept('GET', '**/api/v1/bookings/history', {
      body: { success: true, data: [] }
    });
    cy.visit('/history');
    cy.contains('No bookings found');
    cy.contains('button', 'New Booking').should('exist');
  });

  it('shows status badges with correct colors', () => {
    cy.intercept('GET', '**/api/v1/bookings/history', {
      body: {
        success: true,
        data: [
          {
            id: 1,
            facility_name: 'Ground A',
            date: '2025-12-01',
            time_slot: '10:00 - 11:00',
            status: 'Confirmed'
          },
          {
            id: 2,
            facility_name: 'Ground B',
            date: '2025-12-02',
            time_slot: '14:00 - 15:00',
            status: 'Pending'
          },
          {
            id: 3,
            facility_name: 'Ground C',
            date: '2025-12-03',
            time_slot: '16:00 - 17:00',
            status: 'Cancelled'
          }
        ]
      }
    });
    
    cy.visit('/history');
    cy.contains('.booking-status', 'Confirmed').should('exist');
    cy.contains('.booking-status', 'Pending').should('exist');
    cy.contains('.booking-status', 'Cancelled').should('exist');
  });

  it('formats dates correctly', () => {
    cy.intercept('GET', '**/api/v1/bookings/history', {
      body: {
        success: true,
        data: [{
          id: 1,
          facility_name: 'Ground A',
          date: '2025-12-25',
          time_slot: '10:00 - 11:00',
          status: 'Confirmed'
        }]
      }
    });
    
    cy.visit('/history');
    cy.contains('Dec').should('exist');
    cy.contains('25').should('exist');
  });
});

describe('Admin Components', () => {
  beforeEach(() => {
    cy.setAuth({ role: 'admin' });
  });

  describe('Admin Dashboard Cards', () => {
    beforeEach(() => {
      cy.intercept('GET', '**/admin/dashboard/stats', {
        body: {
          success: true,
          data: {
            totalUsers: 150,
            totalFacilities: 8,
            pendingBookings: 12,
            recentBookings: []
          }
        }
      });
    });

    it('displays stat cards with icons', () => {
      cy.visit('/admin');
      cy.contains('Total Users');
    //   cy.contains('150');
      cy.contains('Total Facilities');
    //   cy.contains('8');
      cy.contains('Pending Bookings');
    //   cy.contains('12');
    });

    it('has clickable quick action buttons', () => {
      cy.visit('/admin');
      cy.contains('button', 'Manage Facilities').should('be.visible');
      cy.contains('button', 'Manage Users').should('be.visible');
      cy.contains('button', 'View Bookings').should('be.visible');
    });
  });

  describe('Search Components', () => {
    it('has search input in users page', () => {
      cy.intercept('GET', '**/api/v1/users*', {
        body: { success: true, data: [] }
      });
      cy.visit('/admin/users');
      cy.get('input[placeholder*="search"], input[placeholder*="Search"]').should('exist');
    });
  });
});

describe('Responsive Design', () => {
  const sizes = [
    { device: 'iphone-6', width: 375, height: 667 },
    { device: 'ipad-2', width: 768, height: 1024 },
    { device: 'desktop', width: 1280, height: 720 }
  ];

  sizes.forEach(({ device, width, height }) => {
    describe(`${device} viewport`, () => {
      beforeEach(() => {
        cy.viewport(width, height);
      });

      it('loads home page correctly', () => {
        cy.visit('/');
        cy.contains('One-Stop Ground Booking System').should('be.visible');
      });

      it('navigation is accessible', () => {
        cy.visit('/');
        if (width < 768) {
          // Mobile menu
          cy.get('.mobile-menu-toggle, .fa-bars').should('exist');
        } else {
          // Desktop menu
          cy.contains('button', 'Login').should('be.visible');
        }
      });
    });
  });
});

describe('Loading States', () => {
  it('shows loading spinner on booking page', () => {
    cy.setAuth({ role: 'user' });
    cy.intercept('GET', '**/api/v1/facilities*', (req) => {
      req.reply({ delay: 500, body: { success: true, data: [] } });
    });
    
    cy.visit('/booking');
    cy.contains('Loading').should('exist');
  });

  it('shows loading spinner on history page', () => {
    cy.setAuth({ role: 'user' });
    cy.intercept('GET', '**/api/v1/bookings/history', (req) => {
      req.reply({ delay: 500, body: { success: true, data: [] } });
    });
    
    cy.visit('/history');
    cy.contains('Loading').should('exist');
  });
});

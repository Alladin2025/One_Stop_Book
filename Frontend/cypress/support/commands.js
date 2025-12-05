// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

// Custom command to set authentication state in localStorage
Cypress.Commands.add('setAuth', ({ token = 'fake-token', role = 'user', userId = '1', name = 'Test User', email = 'test@example.com' } = {}) => {
	window.localStorage.setItem('auth_token', token);
	window.localStorage.setItem('role', role);
	window.localStorage.setItem('user_id', userId);
	window.localStorage.setItem('user_name', name);
	window.localStorage.setItem('user_email', email);
});

// Custom command to clear authentication state
Cypress.Commands.add('clearAuth', () => {
	window.localStorage.removeItem('auth_token');
	window.localStorage.removeItem('role');
	window.localStorage.removeItem('user_id');
	window.localStorage.removeItem('user_name');
	window.localStorage.removeItem('user_email');
});
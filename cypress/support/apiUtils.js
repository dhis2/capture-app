export const asAdmin = () => ({
    username: Cypress.env('dhis2Username'),
    password: Cypress.env('dhis2Password'),
});

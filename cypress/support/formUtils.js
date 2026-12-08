export const waitIfAsyncOperationsAreRunning = (retryClick) => {
    // Wait briefly so React has time to render the modal if operations are in-flight
    cy.wait(500);
    cy.get('body').then($body => {
        if ($body.find('[data-test="dhis2-uicore-modal"]').text().includes('Some operations are still running. Please wait.')) {
            cy.get('[data-test="dhis2-uicore-modal"]', { timeout: 30000 })
                .should('not.exist');
            retryClick();
        }
    });
};

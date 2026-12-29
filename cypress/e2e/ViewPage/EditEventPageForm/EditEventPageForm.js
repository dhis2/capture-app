import { Given, Then, defineStep as And, After, When, Before } from '@badeball/cypress-cucumber-preprocessor';

const timeStamp = Math.round((new Date()).getTime() / 1000);

const cleanUpEvent = () => {
    cy.visit('/#/viewEvent?viewEventId=rgWr86qs0sI');

    cy.get('[data-test="dhis2-uicore-button"]')
        .contains('Edit event')
        .click();

    cy.get('[data-test="dataEntrySection-categorycombo"]')
        .find('[data-test="dhis2-simplesingleselect-selectedvalue-clear"]')
        .click();
    cy.get('[data-test="dataEntrySection-categorycombo"]')
        .find('[data-test="dhis2-simplesingleselect"]')
        .first()
        .click();
    cy.get('[role="option"]').contains('CARE International').click();

    cy.get('[data-test="dhis2-uicore-button"]')
        .contains('Save')
        .click();
};

After({ tags: '@with-event-coc-clean-up' }, cleanUpEvent);

Before({ tags: '@with-event-coc-clean-up' }, cleanUpEvent);

Given('you open the main page with Ngelehun and antenatal care context', () => {
    cy.visit('#/?programId=lxAQ7Zs9VYR&orgUnitId=DiszpKrYNg8');
});

And('you open the first event in the list', () => {
    cy.get('[data-test="online-list-table"]').within(() => {
        cy.get('[data-test="dhis2-uicore-tablebody"]')
            .find('tr')
            .eq(0)
            .click();
    });
});

And('you (incomplete)(complete) and save the event', () => {
    cy.contains('Edit event')
        .click();

    cy.get('[data-test="dataentry-field-complete"]')
        .find('input')
        .click()
        .blur();

    cy.get('[data-test="dhis2-uicore-button"]')
        .contains('Save')
        .click();
});

Then(/^you are redirected to the main page and the event status (.*) is displayed in the list/, (status) => {
    cy.url().should('include', 'programId=lxAQ7Zs9VYR');
    cy.url().should('include', 'orgUnitId=DiszpKrYNg8');
    cy.get('[data-test="online-list-table"]').within(() => {
        cy.get('[data-test="dhis2-uicore-tablebody"]')
            .find('tr')
            .eq(0)
            .contains(status);
    });
});


When(/^you click (Mark complete|Mark incomplete) in the event overflow menu$/, (label) => {
    cy.get('[data-test="event-program-event-overflow-button"]').click();
    cy.get('[data-test="event-program-event-overflow-menu"]')
        .contains(label)
        .click();
});

Then(/^the event overflow menu shows (Mark complete|Mark incomplete)$/, (label) => {
    cy.get('[data-test="event-program-event-overflow-button"]').click();
    cy.get('[data-test="event-program-event-overflow-menu"]')
        .contains(label)
        .should('exist');
    cy.get('[data-test="event-program-event-overflow-button"]').click();
});

And('you go back to the main page using the breadcrumb', () => {
    cy.get('[data-test="event-breadcrumb-mainPage-item"]').click();
});

When(/^you click (Mark complete|Mark incomplete) in the row menu of the first event in the list$/, (label) => {
    cy.get('[data-test="online-list-table"]').within(() => {
        cy.get('[data-test="dhis2-uicore-tablebody"]')
            .find('tr')
            .eq(0)
            .find('[data-test="row-menu-toggle"]')
            .click();
    });
    cy.get('[data-test="row-menu-popper"]')
        .contains(label)
        .click();
});

Then(/^the first event in the list has the status (.*)$/, (status) => {
    cy.get('[data-test="online-list-table"]').within(() => {
        cy.get('[data-test="dhis2-uicore-tablebody"]')
            .find('tr')
            .eq(0)
            .contains(status);
    });
});

Given(/^you land on the view event page with event id: (.*)$/, (eventId) => {
    cy.visit(`/#/viewEvent?viewEventId=${eventId}`);
});

Then('the event details page displays the category combination', () => {
    cy.get('[data-test="dataEntrySection-categorycombo"]')
        .contains('CARE International');
});

And('you enable edit mode', () => {
    cy.get('[data-test="dhis2-uicore-button"]')
        .contains('Edit event')
        .click();
});

When('you change the category combination and save', () => {
    cy.get('[data-test="dataentry-field-attributeCategoryOptions-LFsZ8v5v7rq"]')
        .within(() => {
            cy.get('[data-test="dhis2-simplesingleselect"]')
                .eq(0)
                .click();
        });

    cy.get('button[role="option"]')
        .contains('APHIAplus')
        .click();

    cy.get('[data-test="dhis2-uicore-button"]')
        .contains('Save')
        .click();
});

Then('the event details page displays the updated category combination', () => {
    cy.get('[data-test="dataEntrySection-categorycombo"]')
        .contains('APHIAplus');
});

Given('you open an event in Ngelehun and malaria case context', () => {
    cy.visit('#/viewEvent?viewEventId=a93201a6a99');
});

When('you search for an existing unique id and link to the person', () => {
    cy.intercept('POST', '**/tracker?async=false', (req) => {
        if (req.body.relationships) {
            req.alias = 'postRelationshipData';
        }
    });

    cy.get('[data-test="form-field-lZGmxYbs97q"]')
        .find('input')
        .type('9191132445122')
        .blur();

    cy.get('[data-test="relationship-tei-search-button-relationshipTeiSearch-nEenWmSyUEp-0"]')
        .click();

    cy.get('[data-test="relationship-tei-link-vu9dsAuJ29q"]')
        .click();

    cy.wait('@postRelationshipData', { timeout: 20000 });
});

When('you click the delete relationship button', () => {
    cy.intercept('POST', '**/tracker?importStrategy=DELETE&async=false', (req) => {
        if (req.body.relationships) {
            req.alias = 'deleteRelationshipData';
        }
    });
    cy.get('[data-test="delete-relationship-button"]')
        .click();
});

Then('the relationship is deleted', () => {
    cy.wait('@deleteRelationshipData')
        .then((result) => {
            expect(result.response.statusCode).to.equal(200);
        });
});

And('you select the TB Program', () => {
    cy.get('[data-test="relationship-register-tei-program-selector"]')
        .click()
        .get('[role="option"]:visible')
        .contains('TB program')
        .click();
});

Then('the TB program enroll form is loaded', () => {
    cy.contains('TB identifier').should('exist');
});

Given(/^you land on the edit event page by having typed (.*)$/, (url) => {
    cy.visit(url);
});

When(/^you fill in the note: (.*)$/, (note) => {
    cy.get('[data-test="write-note-btn"]').click();
    cy.get('[data-test="note-textfield"]').type(`${note}-${timeStamp}`).blur();
    cy.wait(100);
    cy.get('[data-test="add-note-btn"]').should('exist');
    cy.get('[data-test="add-note-btn"]').click();
});

Then(/^list should contain the new note: (.*)$/, (note) => {
    cy.get('[data-test="notes-list"]').within(() => {
        cy.get('[data-test="note-item"]').contains(`${note}-${timeStamp}`).should('exist');
    });
});

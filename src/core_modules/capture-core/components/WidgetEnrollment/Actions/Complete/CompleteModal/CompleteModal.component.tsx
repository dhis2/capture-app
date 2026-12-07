import React from 'react';
import { Button, ButtonStrip, Modal, ModalActions, ModalContent, ModalTitle } from '@dhis2/ui';
import i18n from '@dhis2/d2-i18n';
import type { PlainProps } from './completeModal.types';
import { getTermLabelFromProgram, LabelKeys } from '../../../../../customLabels';

export const CompleteModalComponent = ({
    programStagesWithActiveEvents,
    programStagesWithoutAccess,
    program,
    setOpenCompleteModal,
    onCompleteEnrollment,
    onCompleteEnrollmentAndEvents,
}: PlainProps) => {
    const { enrollmentLabel, eventLabel, eventsLabel } = getTermLabelFromProgram(
        [LabelKeys.enrollmentSingular, LabelKeys.eventSingular, LabelKeys.eventPlural],
        { program },
    );
    return (
        <Modal position="middle" large dataTest="widget-enrollment-complete-modal">
            <ModalTitle>{i18n.t('Complete {{enrollmentLabel}}', { enrollmentLabel })}</ModalTitle>
            <ModalContent>
                <p>{i18n.t(
                    'Would you like to complete the {{enrollmentLabel}} and all active {{eventsLabel}} as well?',
                    { enrollmentLabel, eventsLabel },
                )}</p>

                {Object.keys(programStagesWithActiveEvents).length !== 0 && (
                    <>
                        {i18n.t('The following {{eventsLabel}} will be completed{{escape}}', {
                            eventsLabel,
                            escape: ':',
                        })}
                        {Object.keys(programStagesWithActiveEvents).map((key) => {
                            const { count, name } = programStagesWithActiveEvents[key];
                            return (
                                <ul key={key}>
                                    <li>
                                        {i18n.t('{{count}} {{eventLabel}} in {{programStageName}}', {
                                            count,
                                            eventLabel,
                                            eventsLabel,
                                            programStageName: name,
                                            defaultValue: '{{count}} {{eventLabel}} in {{programStageName}}',
                                            defaultValue_plural: '{{count}} {{eventsLabel}} in {{programStageName}}',
                                        })}
                                    </li>
                                </ul>
                            );
                        })}
                    </>
                )}

                {Object.keys(programStagesWithoutAccess).length !== 0 && (
                    <>
                        {i18n.t(
                            'The following {{eventsLabel}} will not be completed due to lack of access{{escape}}',
                            { eventsLabel, escape: ':' },
                        )}
                        {Object.keys(programStagesWithoutAccess).map((key) => {
                            const { count, name } = programStagesWithoutAccess[key];

                            return (
                                <ul key={key}>
                                    <li>
                                        {i18n.t('{{count}} {{eventLabel}} in {{programStageName}}', {
                                            count,
                                            eventLabel,
                                            eventsLabel,
                                            programStageName: name,
                                            defaultValue: '{{count}} {{eventLabel}} in {{programStageName}}',
                                            defaultValue_plural: '{{count}} {{eventsLabel}} in {{programStageName}}',
                                        })}
                                    </li>
                                </ul>
                            );
                        })}
                    </>
                )}

                <ModalActions>
                    <ButtonStrip end>
                        <Button
                            onClick={() => {
                                setOpenCompleteModal(false);
                                onCompleteEnrollmentAndEvents();
                            }}
                            primary
                            dataTest="widget-enrollment-actions-complete-button"
                        >
                            {i18n.t(
                                'Yes, complete {{enrollmentLabel}} and {{eventsLabel}}',
                                { enrollmentLabel, eventsLabel },
                            )}
                        </Button>
                        <Button
                            onClick={() => {
                                setOpenCompleteModal(false);
                                onCompleteEnrollment();
                            }}
                            secondary
                        >
                            {i18n.t('Complete {{enrollmentLabel}} only', { enrollmentLabel })}
                        </Button>
                        <Button onClick={() => setOpenCompleteModal(false)} secondary>
                            {i18n.t('No, cancel')}
                        </Button>
                    </ButtonStrip>
                </ModalActions>
            </ModalContent>
        </Modal>
    );
};

import { Modal, ModalActions, ModalContent, ModalTitle, Button, ButtonStrip } from '@dhis2/ui';
import React from 'react';
import i18n from '@dhis2/d2-i18n';
import type { PlainProps, PlainPropsWithEvents } from './completeModal.types';
import { LabelKeys, useTermLabel } from '../../../../../../customLabels';

export const CompleteEnrollmentAndEventsModalComponent = ({
    programStageName,
    programStagesWithActiveEvents,
    programStagesWithoutAccess,
    onCancel,
    onCompleteEnrollmentAndEvents,
    onCompleteEnrollment,
}: PlainPropsWithEvents) => {
    const { enrollmentLabel, eventLabel, eventsLabel } = useTermLabel(
        [LabelKeys.enrollmentSingular, LabelKeys.eventSingular, LabelKeys.eventPlural],
    );
    return (
        <Modal position="middle" large dataTest="enrollment-complete-modal">
            <ModalTitle>
                {i18n.t('{{programStageName}} completed', {
                    programStageName,
                    interpolation: { escapeValue: false },
                })}
            </ModalTitle>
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
                                    {i18n.t('{{count}} {{eventLabel}} in {{programStageName}}', {
                                        count,
                                        eventLabel,
                                        eventsLabel,
                                        programStageName: name,
                                        defaultValue: '{{count}} {{eventLabel}} in {{programStageName}}',
                                        defaultValue_plural: '{{count}} {{eventsLabel}} in {{programStageName}}',
                                    })}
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
                                    {i18n.t('{{count}} {{eventLabel}} in {{programStageName}}', {
                                        count,
                                        eventLabel,
                                        eventsLabel,
                                        programStageName: name,
                                        defaultValue: '{{count}} {{eventLabel}} in {{programStageName}}',
                                        defaultValue_plural: '{{count}} {{eventsLabel}} in {{programStageName}}',
                                    })}
                                </ul>
                            );
                        })}
                    </>
                )}

                <ModalActions>
                    <ButtonStrip end>
                        <Button onClick={onCompleteEnrollmentAndEvents} primary>
                            {i18n.t(
                                'Yes, complete {{enrollmentLabel}} and {{eventsLabel}}',
                                { enrollmentLabel, eventsLabel },
                            )}
                        </Button>
                        <Button onClick={onCompleteEnrollment} secondary dataTest="enrollment-actions-complete-button">
                            {i18n.t('Complete {{enrollmentLabel}} only', { enrollmentLabel })}
                        </Button>
                        <Button onClick={onCancel} secondary>
                            {i18n.t('No, cancel')}
                        </Button>
                    </ButtonStrip>
                </ModalActions>
            </ModalContent>
        </Modal>
    );
};

export const CompleteEnrollmentModalComponent = ({ programStageName, onCancel, onCompleteEnrollment }: PlainProps) => {
    const { enrollmentLabel } = useTermLabel([LabelKeys.enrollmentSingular]);
    return (
        <Modal position="middle" large>
            <ModalTitle>
                {i18n.t('{{programStageName}} completed', {
                    programStageName,
                    interpolation: { escapeValue: false },
                })}
            </ModalTitle>
            <ModalContent>
                <p>{i18n.t('Would you like to complete the {{enrollmentLabel}}?', { enrollmentLabel })}</p>
                <ModalActions>
                    <ButtonStrip end>
                        <Button onClick={onCompleteEnrollment} primary>
                            {i18n.t('Complete {{enrollmentLabel}}', { enrollmentLabel })}
                        </Button>
                        <Button onClick={onCancel} secondary>
                            {i18n.t('No, cancel')}
                        </Button>
                    </ButtonStrip>
                </ModalActions>
            </ModalContent>
        </Modal>
    );
};

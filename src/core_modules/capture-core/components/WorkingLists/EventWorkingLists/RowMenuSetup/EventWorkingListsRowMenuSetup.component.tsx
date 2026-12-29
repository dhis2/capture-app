import React, { useMemo, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import log from 'loglevel';
import { IconDelete24, IconCheckmark24, IconUndo24, colors } from '@dhis2/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAlert, useDataEngine } from '@dhis2/app-runtime';
import { errorCreator } from 'capture-core-utils';
import { statusTypes as eventStatuses } from 'capture-core/events/statusTypes';
import { EventWorkingListsUpdateTrigger } from '../UpdateTrigger';
import type { CustomRowMenuContents } from '../../WorkingListsBase';
import type { Props } from './eventWorkingListsRowMenuSetup.types';
import { useProgramExpiryForUser, useCompleteEventsExpiryForUser } from '../../../../hooks';
import { isValidPeriod, isWithinCompleteEventsExpiry } from '../../../../utils/validation/validators/form';
import { useAuthority, Authorities } from '../../../../utils/authority';
import { getProgramEventAccess } from '../../../../metaData';
import { getReadOnlyMessage } from '../../../ReadOnlyBadge';
import { updateEventStatus, isCompletableStatus } from '../../../EventOverflowMenu';
import { removeEventChangelogQueries } from '../../../WidgetsChangelog';
import { DeleteEventModal } from './DeleteEventModal';
import { LabelKeys, useTermLabel } from '../../../../customLabels';

export const EventWorkingListsRowMenuSetup = ({
    onDeleteEvent,
    onRefreshList,
    records,
    programId,
    stageId,
    ...passOnProps
}: Props) => {
    const expiryPeriod = useProgramExpiryForUser(programId);
    const completeEventsExpiryDays = useCompleteEventsExpiryForUser(programId);
    const { eventLabel, programStageLabel, programStagesLabel, enrollmentLabel } = useTermLabel(
        [
            LabelKeys.eventSingular,
            LabelKeys.programStageSingular,
            LabelKeys.programStagePlural,
            LabelKeys.enrollmentSingular,
        ],
        { stageId },
    );
    const { hasAuthority: hasUncompleteAuthority } = useAuthority(Authorities.UNCOMPLETE_EVENT);
    const canEditProgramStage = !!getProgramEventAccess(programId, stageId ?? null)?.write;
    const dataEngine = useDataEngine();
    const queryClient = useQueryClient();
    const { show: showError } = useAlert(({ message }) => message, { critical: true });
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [eventIdToDelete, setEventIdToDelete] = useState<string | null>(null);

    const { mutate: updateCompletionStatus } = useMutation(
        ({ eventId, newStatus }: { eventId: string, newStatus: string }) =>
            updateEventStatus(dataEngine, eventId, newStatus),
        {
            onError: (error, { eventId, newStatus }) => {
                showError({ message: i18n.t('An error occurred when updating {{eventLabel}} status', { eventLabel }) });
                log.error(errorCreator('An error occurred when updating event status')({ error, eventId, newStatus }));
            },
            onSuccess: (_, { eventId }) => {
                removeEventChangelogQueries(queryClient, eventId);
                onRefreshList();
            },
        },
    );

    const handleOpenDeleteModal = (eventId: string) => {
        setEventIdToDelete(eventId);
        setDeleteModalOpen(true);
    };

    const handleCloseDeleteModal = () => {
        setDeleteModalOpen(false);
        setEventIdToDelete(null);
    };

    const handleConfirmDelete = (eventId: string) => {
        onDeleteEvent(eventId);
    };

    const customRowMenuContents: CustomRowMenuContents = useMemo(() => {
        const isCompleted = (row): boolean => records?.[row?.id]?.status === eventStatuses.COMPLETED;
        const getCompletionReadOnlyMessage = (row): string => {
            const record = records?.[row?.id];
            const { isWithinValidPeriod } = isValidPeriod(record?.occurredAt, expiryPeriod);
            const isWithinCompleteExpiry = isWithinCompleteEventsExpiry(record?.completedAt, completeEventsExpiryDays);
            const eventCompleted = isCompleted(row);
            // TODO: Write access to the event's attribute option combo (category options) is not checked here,
            // so the server rejects the change and the generic error alert is shown. Tracker events don't check it
            // either; add it for both together (pass attributeOptionComboWriteAccess).
            return getReadOnlyMessage({
                programWriteAccess: true,
                trackedEntityTypeWriteAccess: true,
                programStageWriteAccess: canEditProgramStage,
                trackedEntityName: undefined,
                multipleStages: false,
                isEventBlockedByExpiry: !isWithinValidPeriod || !isWithinCompleteExpiry,
                isEventBlockedByCompletion: false,
                isEventCompleted: eventCompleted,
                canToggleCompletion: !eventCompleted || hasUncompleteAuthority,
                trackedEntityInactive: false,
                enrollmentLabel,
                programStageLabel,
                programStagesLabel,
                eventLabel,
            });
        };

        const toggleCompletionItem = {
            key: 'toggleCompletionItem',
            clickHandler: row => updateCompletionStatus({
                eventId: row.id,
                newStatus: isCompleted(row) ? eventStatuses.ACTIVE : eventStatuses.COMPLETED,
            }),
            icon: row => (isCompleted(row) ? <IconUndo24 /> : <IconCheckmark24 />),
            label: row => (isCompleted(row) ? i18n.t('Mark incomplete') : i18n.t('Mark complete')),
            tooltipContent: row => getCompletionReadOnlyMessage(row) || null,
            tooltipEnabled: row => !!getCompletionReadOnlyMessage(row),
            disabled: row => !!getCompletionReadOnlyMessage(row),
            hidden: row => !isCompletableStatus(records?.[row?.id]?.status),
        };

        return [...(canEditProgramStage ? [toggleCompletionItem] : []), {
            key: 'deleteEventItem',
            clickHandler: ({ id }) => handleOpenDeleteModal(id),
            icon: <IconDelete24 color={colors.red400} />,
            label: i18n.t('Delete {{eventLabel}}', { eventLabel }),
            tooltipContent: (row) => {
                const { occurredAt } = row ?? {};
                const { isWithinValidPeriod } = isValidPeriod(occurredAt, expiryPeriod);
                return isWithinValidPeriod ? null : i18n.t(
                    '{{occurredAt}} belongs to an expired period. {{eventLabel}} cannot be deleted',
                    {
                        occurredAt,
                        eventLabel,
                    },
                );
            },
            tooltipEnabled: (row) => {
                const { occurredAt } = row ?? {};
                const { isWithinValidPeriod } = isValidPeriod(occurredAt, expiryPeriod);
                return !isWithinValidPeriod;
            },
            disabled: (row) => {
                const { occurredAt } = row ?? {};
                const { isWithinValidPeriod } = isValidPeriod(occurredAt, expiryPeriod);
                return !isWithinValidPeriod;
            },
        }];
    }, [
        records,
        expiryPeriod,
        completeEventsExpiryDays,
        canEditProgramStage,
        hasUncompleteAuthority,
        updateCompletionStatus,
        enrollmentLabel,
        programStageLabel,
        programStagesLabel,
        eventLabel,
    ]);


    return (
        <>
            <EventWorkingListsUpdateTrigger
                {...passOnProps}
                programId={programId}
                customRowMenuContents={customRowMenuContents}
            />
            {deleteModalOpen && eventIdToDelete && (
                <DeleteEventModal
                    eventId={eventIdToDelete}
                    stageId={stageId}
                    onClose={handleCloseDeleteModal}
                    onConfirmDelete={handleConfirmDelete}
                />
            )}
        </>
    );
};

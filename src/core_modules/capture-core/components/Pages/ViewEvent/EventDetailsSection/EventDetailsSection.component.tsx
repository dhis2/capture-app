import React, { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { dataEntryIds, dataEntryKeys } from 'capture-core/constants';
import { withStyles } from 'capture-core-utils/styles';
import {
    spacers,
    IconFileDocument24,
    Button,
    IconMore16,
    FlyoutMenu,
    MenuDivider,
} from '@dhis2/ui';
import { useQueryClient } from '@tanstack/react-query';
import i18n from '@dhis2/d2-i18n';
import { ViewEventSection } from '../Section/ViewEventSection.component';
import { ViewEventSectionHeader } from '../Section/ViewEventSectionHeader.component';
import { EditEventDataEntry } from '../../../WidgetEventEdit/EditEventDataEntry/EditEventDataEntry.container';
import { ViewEventDataEntry } from '../../../WidgetEventEdit/ViewEventDataEntry/ViewEventDataEntry.container';
import { useCoreOrgUnit } from '../../../../metadataRetrieval/coreOrgUnit';
import { NoticeBox } from '../../../NoticeBox';
import { EventChangelogWrapper } from '../../../WidgetEventEdit/EventChangelogWrapper';
import { OverflowButton } from '../../../Buttons';
import { removeEventChangelogQueries } from '../../../WidgetsChangelog';
import { ChangelogMenuItem, CompletionMenuItem, isCompletableStatus } from '../../../EventOverflowMenu';
import { getReadOnlyMessage } from '../../../ReadOnlyBadge';
import { changeEventFromUrl, eventStatusUpdated } from '../ViewEventComponent/viewEvent.actions';
import { pageKeys } from '../../../App/withAppUrlSync';
import { useCategoryCombinations } from '../../../DataEntryDhis2Helpers/AOC/useCategoryCombinations';
import { useMetadataForProgramStage } from '../../../DataEntries/common/ProgramStage/useMetadataForProgramStage';
import { useProgramExpiryForUser, useEventEditPermissions, useEventChangelogEnabled } from '../../../../hooks';
import { convertFormToClient } from '../../../../converters';
import { dataElementTypes } from '../../../../metaData';
import { LabelKeys, useTermLabel } from '../../../../customLabels';
import type { PlainProps } from './EventDetailsSection.types';
import { FormFieldPluginContextIdsProvider } from '../../../D2Form/FormFieldPlugin';

const getStyles: any = () => ({
    container: {
        flexGrow: 2,
        flexBasis: 0,
    },
    dataEntryContent: {
        display: 'flex',
        gap: spacers.dp8,
    },
    dataEntryContainer: {
        flexGrow: 1,
    },
    headerContainer: {
        display: 'flex',
        width: '100%',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacers.dp8,
    },
    actionsContainer: {
        flexShrink: 0,
        display: 'flex',
        gap: spacers.dp4,
    },
    button: {
        whiteSpace: 'nowrap',
        paddingInlineStart: spacers.dp8,
    },
    editButtonContainer: {},
});

const EventDetailsSectionPlain = (props: PlainProps & { classes: any }) => {
    const {
        classes,
        eventId,
        onOpenEditEvent,
        isEditEventPage,
        programStage,
        eventAccess,
        onBackToAllEvents,
        programId,
        showEditButton,
        ...passOnProps
    } = props;
    const orgUnitId = useSelector((state: { viewEventPage: { loadedValues: any } }) =>
        state.viewEventPage.loadedValues?.orgUnit?.id);
    const loadedValues = useSelector((state: { viewEventPage: { loadedValues: any } }) => state.viewEventPage.loadedValues);
    const { formFoundation } = useMetadataForProgramStage({ programId });
    const { orgUnit, error } = useCoreOrgUnit(orgUnitId);
    const { programCategory, isLoading } = useCategoryCombinations(programId);
    const queryClient = useQueryClient();
    const [changeLogIsOpen, setChangeLogIsOpen] = useState(false);
    const [actionsIsOpen, setActionsIsOpen] = useState(false);
    const expiryPeriod = useProgramExpiryForUser(programId);
    const changelogEnabled = useEventChangelogEnabled(programId);
    const dispatch = useDispatch();
    const eventStatus = loadedValues?.eventContainer?.event?.status;
    const {
        canToggleCompletion,
        canEditProgramStage,
        isEventBlockedByExpiry,
        isEventBlockedByCompletion,
        isEventCompleted,
    } = useEventEditPermissions({
        programId,
        stage: programStage,
        eventStatus,
        occurredAtClient: convertFormToClient(loadedValues?.dataEntryValues?.occurredAt, dataElementTypes.DATE) as string,
        completedAtClient: loadedValues?.eventContainer?.event?.completedAt,
        scheduledAtClient: loadedValues?.eventContainer?.event?.scheduledAt,
    });
    const showCompletionMenuItem = eventAccess.write && !isEditEventPage && isCompletableStatus(eventStatus);
    const hasMenuActions = changelogEnabled || showCompletionMenuItem;
    const { eventLabel, programStageLabel, programStagesLabel, enrollmentLabel } = useTermLabel(
        [
            LabelKeys.eventSingular,
            LabelKeys.programStageSingular,
            LabelKeys.programStagePlural,
            LabelKeys.enrollmentSingular,
        ],
        { stageId: programStage.id },
    );
    const readOnlyMessage = getReadOnlyMessage({
        programWriteAccess: eventAccess.write,
        trackedEntityTypeWriteAccess: true,
        programStageWriteAccess: canEditProgramStage,
        trackedEntityName: undefined,
        multipleStages: false,
        isEventBlockedByExpiry,
        isEventBlockedByCompletion,
        isEventCompleted,
        canToggleCompletion,
        trackedEntityInactive: false,
        enrollmentLabel,
        programStageLabel,
        programStagesLabel,
        eventLabel,
    });
    const onSaveExternal = useCallback(() => {
        removeEventChangelogQueries(queryClient, eventId);
        onBackToAllEvents();
    }, [eventId, queryClient, onBackToAllEvents]);
    const onCompletionStatusSuccess = useCallback(() => {
        dispatch(changeEventFromUrl(eventId, pageKeys.VIEW_EVENT));
        // Dispatched after the reload, which resets the page state, so the working list refreshes on back
        dispatch(eventStatusUpdated(eventId));
    }, [dispatch, eventId]);

    if (error) {
        return error.errorComponent;
    }

    const renderDataEntryContainer = () => (
        <FormFieldPluginContextIdsProvider
            programId={programId}
            programStageId={programStage.id}
            eventId={eventId}
        >
            <div className={classes.dataEntryContainer}>
                {isEditEventPage ?
                    <EditEventDataEntry
                        dataEntryId={dataEntryIds.SINGLE_EVENT}
                        formFoundation={formFoundation}
                        orgUnit={orgUnit}
                        onSaveExternal={onSaveExternal}
                        expiryPeriod={expiryPeriod}
                        programId={programId}
                        canToggleCompletion={canToggleCompletion}
                        {...passOnProps}
                    /> :
                    <ViewEventDataEntry
                        dataEntryId={dataEntryIds.SINGLE_EVENT}
                        formFoundation={formFoundation}
                        programId={programId}
                        {...passOnProps}
                    />
                }
            </div>
        </FormFieldPluginContextIdsProvider>
    );

    const renderActionsContainer = () => (
        <div className={classes.actionsContainer}>
            {showEditButton &&
                <div className={classes.editButtonContainer}>
                    <Button
                        className={classes.button}
                        onClick={() => onOpenEditEvent(orgUnit, programCategory)}
                        secondary
                        small
                    >
                        {i18n.t('Edit {{eventLabel}}', { eventLabel })}
                    </Button>
                </div>}
            {hasMenuActions &&
                <OverflowButton
                    open={actionsIsOpen}
                    onClick={() => setActionsIsOpen(prev => !prev)}
                    secondary
                    small
                    icon={<IconMore16 />}
                    dataTest="event-program-event-overflow-button"
                    component={(
                        <FlyoutMenu
                            dense
                            maxWidth="250px"
                            dataTest="event-program-event-overflow-menu"
                        >
                            {changelogEnabled && (
                                <ChangelogMenuItem
                                    onOpenChangelog={() => setChangeLogIsOpen(true)}
                                    onClose={() => setActionsIsOpen(false)}
                                />
                            )}
                            {changelogEnabled && showCompletionMenuItem && <MenuDivider />}
                            {showCompletionMenuItem && (
                                <CompletionMenuItem
                                    eventId={eventId}
                                    eventStatus={eventStatus}
                                    stageId={programStage.id}
                                    onSuccess={onCompletionStatusSuccess}
                                    onClose={() => setActionsIsOpen(false)}
                                    canToggleCompletion={canToggleCompletion}
                                    readOnlyMessage={readOnlyMessage}
                                />
                            )}
                        </FlyoutMenu>
                    )}
                />}
        </div>
    );

    if (!orgUnit || !formFoundation || isLoading) {
        return null;
    }

    return (
        <div className={classes.container}>
            <ViewEventSection
                header={(
                    <div className={classes.headerContainer}>
                        <ViewEventSectionHeader
                            text={i18n.t('{{eventLabel}} details', { eventLabel })}
                            icon={IconFileDocument24}
                        />
                        {renderActionsContainer()}
                    </div>
                )}
            >
                <div className={classes.dataEntryContainer}>
                    {renderDataEntryContainer()}
                </div>
                {isEditEventPage && (
                    <NoticeBox
                        formId={`${dataEntryIds.SINGLE_EVENT}-${dataEntryKeys.EDIT}`}
                    />
                )}
            </ViewEventSection>
            {changeLogIsOpen && (
                <EventChangelogWrapper
                    isOpen
                    setIsOpen={setChangeLogIsOpen}
                    eventId={eventId}
                    formFoundation={programStage.stageForm}
                />
            )}
        </div>
    );
};

export const EventDetailsSection = withStyles(getStyles)(EventDetailsSectionPlain);

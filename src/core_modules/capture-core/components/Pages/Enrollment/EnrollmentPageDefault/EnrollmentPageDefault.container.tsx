import React, { useCallback, useRef } from 'react';
import i18n from '@dhis2/d2-i18n';
import log from 'loglevel';
import { errorCreator } from 'capture-core-utils';
import { useDispatch, useSelector } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
import type { ApiEnrollmentEvent } from 'capture-core-utils/types/api-types';
import { LabelKeys, useTermLabel } from '../../../../customLabels';
import { removeEventChangelogQueries } from '../../../WidgetsChangelog';
import {
    commitEnrollmentAndEvents,
    EnrollmentAccessProvider,
    rollbackEnrollmentAndEvents,
    showEnrollmentError,
    updateEnrollmentAndEvents,
    updateEnrollmentAttributeValues,
    updateEnrollmentDate,
    updateIncidentDate,
    updateEnrollmentGeometry,
    useCommonEnrollmentDomainData,
    useEnrollmentScopeRuleEffects,
    selectEnrollmentWidgetEffects,
} from '../../common/EnrollmentOverviewDomain';
import {
    deleteEnrollment,
    updateEnrollmentDate as updateTopBarEnrollmentDate,
    updateTeiDisplayName,
} from '../EnrollmentPage.actions';
import { useTrackerProgram } from '../../../../hooks/useTrackerProgram';
import { useCoreOrgUnit } from '../../../../metadataRetrieval/coreOrgUnit';
import { DataStoreKeyByPage, EnrollmentPageLayout } from '../../common/EnrollmentOverviewDomain/EnrollmentPageLayout';
import { useProgramMetadata, useProgramStages } from './hooks';
import { useNavigate, buildUrlQueryString, useLocationQuery } from '../../../../utils/routing';
import { useLinkedRecordClick } from '../../common/TEIRelationshipsWidget';
import {
    useEnrollmentPageLayout,
} from '../../common/EnrollmentOverviewDomain/EnrollmentPageLayout/hooks/useEnrollmentPageLayout';
import { DefaultPageLayout, WidgetsForEnrollmentPageDefault } from './DefaultPageLayout';
import { AskToCreateNew } from './AskToCreateNew';
import { LoadingMaskForPage } from '../../../LoadingMasks';
import {
    EnrollmentPageKeys,
} from '../../common/EnrollmentOverviewDomain/EnrollmentPageLayout/DefaultEnrollmentLayout.constants';
import {
    addPersistedEnrollmentEvents,
    deleteEnrollmentEvent,
    setTrackedEntityInactiveStatus,
} from '../../common/EnrollmentOverviewDomain/enrollment.actions';
import { useHideWidgetByRuleLocations } from '../../../../hooks';


export const EnrollmentPageDefault = () => {
    const { navigate } = useNavigate();
    const dispatch = useDispatch();
    const queryClient = useQueryClient();
    const { status: widgetEnrollmentStatus } = useSelector(({ widgetEnrollment }: any) => widgetEnrollment);
    const { enrollmentId, programId, teiId, orgUnitId } = useLocationQuery();
    const { enrollmentLabel } = useTermLabel([LabelKeys.enrollmentSingular]);
    const { onLinkedRecordClick } = useLinkedRecordClick();
    const {
        pageLayout,
        isLoading,
    } = useEnrollmentPageLayout({
        selectedScopeId: programId,
        defaultPageLayout: DefaultPageLayout,
        dataStoreKey: DataStoreKeyByPage.ENROLLMENT_OVERVIEW,
    });

    const {
        error: enrollmentsError,
        enrollment,
        attributeValues,
        readOnly: trackedEntityInactive,
        ownerOrgUnitId,
    } = useCommonEnrollmentDomainData(teiId, enrollmentId, programId);
    const program = useTrackerProgram(programId);
    const { orgUnit: ownerOrgUnit, error: ownerOrgUnitError } = useCoreOrgUnit(ownerOrgUnitId);

    const onStatusToggleSuccess = useCallback(() => {
        dispatch(setTrackedEntityInactiveStatus(!trackedEntityInactive));
    }, [dispatch, trackedEntityInactive]);
    const { error: programMetaDataError, programMetadata } = useProgramMetadata(programId);
    const stages = useProgramStages(program, programMetadata?.programStages);
    /*
        regarding useTrackerProgram, useProgramMetadata, useProgramStages
        We should refactor this to only grab metadata from IndexedDB and build the appropriate data structures
        needed. At the moment it is a bit chaotic and confusing because some of the metadata is retrieved from the
        in-memory objects
        (these objects remain in memory for the entire session, consuming a lot of memory and we don't want to add additional
        data here) and some is grabbed from IndexedDB.
        https://dhis2.atlassian.net/browse/DHIS2-17574
    */

    if (programMetaDataError || enrollmentsError || ownerOrgUnitError) {
        log.error(errorCreator('Enrollment page could not be loaded')(
            { programMetaDataError, enrollmentsError, ownerOrgUnitError },
        ));
    }

    const rulesReady = useEnrollmentScopeRuleEffects({
        enrollmentId,
        orgUnit: ownerOrgUnit,
        program,
        apiEnrollment: enrollment,
        apiAttributeValues: attributeValues,
    });

    const stagesReady = useRef(false);
    stagesReady.current = stagesReady.current || rulesReady;

    const outputEffects = useSelector(selectEnrollmentWidgetEffects);
    const hideWidgets = useHideWidgetByRuleLocations(program.programRules);

    const onDeleteTrackedEntitySuccess = useCallback(() => {
        navigate(`/?${buildUrlQueryString({ orgUnitId, programId })}`);
    }, [navigate, orgUnitId, programId]);

    const onDelete = () => {
        navigate(`/enrollment?${buildUrlQueryString({ orgUnitId, programId, teiId })}`);
        dispatch(deleteEnrollment({ enrollmentId }));
    };

    const onViewAll = (stageId: string) => {
        navigate(
            `/enrollment/stageEvents?${buildUrlQueryString({ orgUnitId, programId, stageId })}`);
    };

    const onCreateNew = (stageId: string) => {
        navigate(
            `/enrollmentEventNew?${buildUrlQueryString({ orgUnitId, programId, teiId, enrollmentId, stageId })}`,
        );
    };

    const onEventClick = (eventId: string) => {
        navigate(`/enrollmentEventEdit?${buildUrlQueryString({ orgUnitId, eventId })}`);
    };

    const onUpdateTeiAttributeValues = useCallback((updatedAttributeValues: any, teiDisplayName: string) => {
        dispatch(updateEnrollmentAttributeValues(updatedAttributeValues
            .map(({ attribute, value }: any) => ({ id: attribute, value })),
        ));
        dispatch(updateTeiDisplayName(teiDisplayName));
    }, [dispatch]);

    const onUpdateEnrollmentDate = useCallback((enrollmentDate: string) => {
        dispatch(updateEnrollmentDate(enrollmentDate));
        dispatch(updateTopBarEnrollmentDate({ enrollmentId, enrollmentDate }));
    }, [dispatch, enrollmentId]);

    const onUpdateIncidentDate = useCallback((incidentDate: string) => {
        dispatch(updateIncidentDate(incidentDate));
    }, [dispatch]);

    const onUpdateEnrollmentGeometry = useCallback((geometry: Record<string, unknown> | null) => {
        dispatch(updateEnrollmentGeometry(geometry));
    }, [dispatch]);

    const onDeleteEvent = useCallback((eventId: string) => {
        dispatch(deleteEnrollmentEvent(eventId));
    }, [dispatch]);

    const onRollbackDeleteEvent = useCallback((eventDetails: ApiEnrollmentEvent) => {
        dispatch(addPersistedEnrollmentEvents({ events: [eventDetails] }));
    }, [dispatch]);

    const onAddNew = () => {
        navigate(`/new?${buildUrlQueryString({ orgUnitId, programId, teiId })}`);
    };

    const onAccessLostFromTransfer = () => {
        navigate(`/?${buildUrlQueryString({ orgUnitId, programId })}`);
    };

    const onEnrollmentError = (message: string) => dispatch(showEnrollmentError({ message }));
    const onUpdateEnrollmentStatus = useCallback(
        (enrollmentToUpdate: any) => dispatch(updateEnrollmentAndEvents(enrollmentToUpdate)),
        [dispatch],
    );
    const onUpdateEnrollmentStatusError = useCallback(
        (message: string) => {
            dispatch(rollbackEnrollmentAndEvents());
            dispatch(showEnrollmentError({ message }));
        },
        [dispatch],
    );
    const onUpdateEnrollmentStatusSuccess = useCallback(() => {
        dispatch(commitEnrollmentAndEvents());
        removeEventChangelogQueries(queryClient);
    }, [dispatch, queryClient]);

    const onBackToMainPage = useCallback(() => {
        navigate(`/?${buildUrlQueryString({ orgUnitId, programId })}`);
    }, [navigate, orgUnitId, programId]);

    if (isLoading) {
        return (
            <LoadingMaskForPage />
        );
    }

    return (
        <EnrollmentAccessProvider program={program} trackedEntityInactive={trackedEntityInactive}>
            <EnrollmentPageLayout
                pageLayout={pageLayout}
                currentPage={EnrollmentPageKeys.OVERVIEW}
                availableWidgets={WidgetsForEnrollmentPageDefault}
                teiId={teiId}
                orgUnitId={orgUnitId}
                ownerOrgUnitId={ownerOrgUnitId}
                program={program}
                stages={stagesReady.current ? stages : undefined}
                events={enrollment?.events}
                enrollmentId={enrollmentId}
                onAddNew={onAddNew}
                onDelete={onDelete}
                onDeleteTrackedEntitySuccess={onDeleteTrackedEntitySuccess}
                onStatusToggleSuccess={onStatusToggleSuccess}
                onViewAll={onViewAll}
                onBackToMainPage={onBackToMainPage}
                onCreateNew={onCreateNew}
                widgetEffects={outputEffects}
                hideWidgets={hideWidgets}
                onEventClick={onEventClick}
                onDeleteEvent={onDeleteEvent}
                onRollbackDeleteEvent={onRollbackDeleteEvent}
                onLinkedRecordClick={onLinkedRecordClick}
                onUpdateTeiAttributeValues={onUpdateTeiAttributeValues}
                onUpdateEnrollmentDate={onUpdateEnrollmentDate}
                onUpdateIncidentDate={onUpdateIncidentDate}
                onUpdateEnrollmentGeometry={onUpdateEnrollmentGeometry}
                onEnrollmentError={onEnrollmentError}
                onUpdateEnrollmentStatus={onUpdateEnrollmentStatus}
                onUpdateEnrollmentStatusSuccess={onUpdateEnrollmentStatusSuccess}
                onUpdateEnrollmentStatusError={onUpdateEnrollmentStatusError}
                widgetEnrollmentStatus={widgetEnrollmentStatus}
                onAccessLostFromTransfer={onAccessLostFromTransfer}
                feedbackEmptyText={i18n.t(
                    'No feedback for this {{enrollmentLabel}} yet',
                    { enrollmentLabel },
                )}
                indicatorEmptyText={i18n.t(
                    'No indicator output for this {{enrollmentLabel}} yet',
                    { enrollmentLabel },
                )}
            />
            <AskToCreateNew />
        </EnrollmentAccessProvider>
    );
};

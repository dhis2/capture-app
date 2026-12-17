import React, { useEffect, useMemo, useCallback } from 'react';
import { useSelector } from 'react-redux';
import i18n from '@dhis2/d2-i18n';
import log from 'loglevel';
import { errorCreator } from 'capture-core-utils';
import { ProgramStageSelectorComponent } from './ProgramStageSelector.component';
import { LoadingMaskElementCenter } from '../../../LoadingMasks';
import { Widget } from '../../../Widget';
import {
    useCommonEnrollmentDomainData,
    useEnrollmentScopeRuleEffects,
    selectEnrollmentHiddenProgramStageIds,
} from '../../common/EnrollmentOverviewDomain';
import { LabelKeys, useTermLabel } from '../../../../customLabels';
import type { Props } from './ProgramStageSelector.types';
import { useProgramFromIndexedDB } from '../../../../utils/cachedDataHooks/useProgramFromIndexedDB';
import { useNavigate, useLocationQuery, buildUrlQueryString } from '../../../../utils/routing';
import { useCoreOrgUnit } from '../../../../metadataRetrieval/coreOrgUnit';
import { useTrackerProgram } from '../../../../hooks/useTrackerProgram';
import { countNonSkippedEvents } from '../../../../events/countNonSkippedEvents';

export const ProgramStageSelector = ({ programId, orgUnitId, teiId, enrollmentId }: Props) => {
    const { navigate } = useNavigate();
    const { programStageLabel, programStagesLabel, eventLabel } = useTermLabel(
        [LabelKeys.programStageSingular, LabelKeys.programStagePlural, LabelKeys.eventSingular],
    );
    const { tab } = useLocationQuery();
    const { error: enrollmentsError, enrollment, attributeValues, ownerOrgUnitId } = useCommonEnrollmentDomainData(
        teiId,
        enrollmentId,
        programId,
    );
    const {
        program,
        isLoading: programLoading,
        isError: programError,
    } = useProgramFromIndexedDB(programId);

    const { orgUnit, error: orgUnitError } = useCoreOrgUnit(ownerOrgUnitId);
    const programRules = useTrackerProgram(programId);

    const rulesReady = useEnrollmentScopeRuleEffects({
        enrollmentId,
        orgUnit,
        program: programRules,
        apiEnrollment: enrollment,
        apiAttributeValues: attributeValues,
    });
    const hiddenProgramStageIds = useSelector(selectEnrollmentHiddenProgramStageIds);

    useEffect(() => {
        if (enrollmentsError || programError || orgUnitError) {
            log.error(errorCreator('Enrollment page could not be loaded')({
                enrollmentsError,
                programError,
                orgUnitError,
            }));
        }
    }, [enrollmentsError, programError, orgUnitError]);

    const programStages = useMemo(() => !programLoading &&
        program?.programStages?.reduce((accStage: any, currentStage: any) => {
            accStage.push({
                id: currentStage.id,
                dataAccess: currentStage.access.data,
                eventCount: countNonSkippedEvents(enrollment?.events, currentStage.id),
                displayName: currentStage.displayName,
                style: currentStage.style,
                repeatable: currentStage.repeatable,
                hiddenProgramStage: Boolean(hiddenProgramStageIds?.[currentStage.id]),
            });
            return accStage;
        }, []), [enrollment?.events, program?.programStages, programLoading, hiddenProgramStageIds]);

    const onSelectProgramStage = useCallback((newStageId: string) =>
        navigate(`enrollmentEventNew?${buildUrlQueryString({
            programId,
            orgUnitId,
            teiId,
            enrollmentId,
            stageId: newStageId,
            tab,
        })}`), [navigate, programId, orgUnitId, teiId, enrollmentId, tab]);

    const onCancel = useCallback(() =>
        navigate(`enrollment?${buildUrlQueryString({ programId, orgUnitId, teiId, enrollmentId })}`),
    [navigate, programId, orgUnitId, teiId, enrollmentId]);

    const availableStages = useMemo(() => {
        if (!Array.isArray(programStages) || !programStages.length) {
            return [];
        }
        return programStages.filter((stage) => {
            const isStageDisabled = !stage.dataAccess.write ||
                (!stage.repeatable && stage.eventCount > 0) ||
                stage.hiddenProgramStage;
            return !isStageDisabled;
        });
    }, [programStages]);

    useEffect(() => {
        if (!rulesReady) return;
        if (programStages && !availableStages.length) {
            onCancel();
        }
        if (availableStages.length === 1) {
            onSelectProgramStage(availableStages[0].id);
        }
    }, [availableStages, onSelectProgramStage, onCancel, programStages, rulesReady]);

    return (
        <>
            {program &&
                <Widget
                    header={i18n.t('Choose a {{programStageLabel}} for a new {{eventLabel}}', {
                        programStageLabel,
                        eventLabel,
                    })}
                    noncollapsible
                >
                    {rulesReady ?
                        <ProgramStageSelectorComponent
                            programStages={availableStages}
                            programId={programId}
                            onSelectProgramStage={onSelectProgramStage}
                            onCancel={onCancel}
                        />
                        : <LoadingMaskElementCenter />
                    }
                </Widget>
            }
            {!program && (programLoading ?
                <LoadingMaskElementCenter /> :
                i18n.t('{{programStagesLabel}} could not be loaded', { programStagesLabel }))
            }
        </>
    );
};

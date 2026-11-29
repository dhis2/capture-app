import React, { useRef } from 'react';
import type { ComponentType } from 'react';
import { useSelector } from 'react-redux';
import { EnrollmentRegistrationEntryComponent } from './EnrollmentRegistrationEntry.component';
import type { OwnProps } from './EnrollmentRegistrationEntry.types';
import { useLifecycle } from './hooks';
import { useCoreOrgUnit } from '../../../metadataRetrieval/coreOrgUnit';
import { dataEntryHasChanges } from '../../DataEntry/common/dataEntryHasChanges';
import { getDataEntryKey } from '../../DataEntry/common/getDataEntryKey';
import { useGenerateOrgUnitCodeValues } from '../common/TEIAndEnrollment/useGenerateOrgUnitCodeValues';
import {
    useValidateOrgUnitScopedUniqueValues,
} from '../common/TEIAndEnrollment/useValidateOrgUnitScopedUniqueValues';
import {
    useBuildEnrollmentPayload,
} from './hooks/useBuildEnrollmentPayload';
import type { RelatedStageRefPayload } from '../../WidgetRelatedStages';

export const EnrollmentRegistrationEntry: ComponentType<OwnProps> = ({
    selectedScopeId,
    id,
    saveButtonText,
    trackedEntityInstanceAttributes,
    trackedEntityOrgUnitId,
    orgUnitId,
    teiId,
    onSave,
    onCancel,
    ...passOnProps
}) => {
    const relatedStageRef = useRef<RelatedStageRefPayload | null>(null);
    const defaultOrgUnitId = orgUnitId || (teiId ? trackedEntityOrgUnitId : undefined);
    const { orgUnit: defaultOrgUnit, error } = useCoreOrgUnit(defaultOrgUnitId);
    const defaultOrgUnitReady = !defaultOrgUnitId || !!defaultOrgUnit;
    const {
        ready,
        skipDuplicateCheck,
        firstStageMetaData,
        formId,
        enrollmentMetadata,
        formFoundation,
    } = useLifecycle(selectedScopeId, id, trackedEntityInstanceAttributes, defaultOrgUnit, teiId, defaultOrgUnitReady);
    const dataEntryItemId = useSelector(({ dataEntries }: any) => dataEntries[id]?.itemId);
    const dataEntryKey = getDataEntryKey(id, dataEntryItemId);
    const orgUnitFieldValue = useSelector(({ dataEntriesFieldsValue }: any) =>
        dataEntriesFieldsValue[dataEntryKey]?.orgUnit);
    useGenerateOrgUnitCodeValues({
        formFoundation,
        formId: dataEntryKey,
        orgUnitId: orgUnitFieldValue?.id,
        ready,
    });
    useValidateOrgUnitScopedUniqueValues({
        formFoundation,
        formId: dataEntryKey,
        orgUnitId: orgUnitFieldValue?.id,
        programId: selectedScopeId,
        trackedEntityTypeId: enrollmentMetadata?.trackedEntityType?.id,
        teiId,
        ready,
    });
    const { buildTeiWithEnrollment } = useBuildEnrollmentPayload({
        programId: selectedScopeId,
        dataEntryId: id,
        teiId,
        trackedEntityOrgUnitId,
        trackedEntityTypeId: enrollmentMetadata?.trackedEntityType?.id || undefined,
    });

    const isUserInteractionInProgress: boolean = useSelector(
        (state: any) =>
            dataEntryHasChanges(state, 'newPageDataEntryId-newEnrollment')
          || dataEntryHasChanges(state, 'newPageDataEntryId-newTei')
          || dataEntryHasChanges(state, 'relationship-newTei')
          || dataEntryHasChanges(state, 'relationship-newEnrollment'),
    );
    const trackedEntityTypeNameLC = enrollmentMetadata?.trackedEntityType?.name.toLocaleLowerCase() ?? '';

    const isSavingInProgress = useSelector(({ possibleDuplicates, newPage }: any) =>
        possibleDuplicates.isLoading || possibleDuplicates.isUpdating || !!newPage.uid);

    if (!formFoundation) {
        return null;
    }

    if (error) {
        return error.errorComponent;
    }

    const onSaveWithEnrollment = () => {
        const { teiWithEnrollment, formHasError, redirect } =
            buildTeiWithEnrollment(relatedStageRef);
        !formHasError && onSave(teiWithEnrollment, redirect);
    };

    return (
        <EnrollmentRegistrationEntryComponent
            {...passOnProps}
            relatedStageRef={relatedStageRef}
            firstStageMetaData={firstStageMetaData}
            selectedScopeId={selectedScopeId}
            formId={formId}
            formFoundation={formFoundation}
            id={id}
            onCancel={onCancel}
            saveButtonText={saveButtonText(trackedEntityTypeNameLC)}
            ready={ready && !!enrollmentMetadata}
            teiId={teiId}
            enrollmentMetadata={enrollmentMetadata}
            skipDuplicateCheck={skipDuplicateCheck}
            orgUnitName={orgUnitFieldValue?.name}
            isUserInteractionInProgress={isUserInteractionInProgress}
            isSavingInProgress={isSavingInProgress}
            onSave={onSaveWithEnrollment}
        />
    );
};

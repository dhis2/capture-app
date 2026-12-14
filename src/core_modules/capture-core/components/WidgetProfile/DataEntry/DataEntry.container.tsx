import { v4 as uuid } from 'uuid';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useDataEngine } from '@dhis2/app-runtime';
import log from 'loglevel';
import { pipe } from 'capture-core-utils';
import { convertServerToClient, convertClientToView } from 'capture-core/converters';
import { dataElementTypes } from 'capture-core/metaData';
import { makeQuerySingleResource } from 'capture-core/utils/api';
import type { Props } from './dataEntry.types';
import { DataEntryComponent } from './DataEntry.component';
import { DataEntryReadOnlyComponent } from './DataEntryReadOnly.component';
import { useLifecycle, useFormValidations } from './hooks';
import { getUpdateFieldActions, updateTeiRequest, setTeiModalError } from './dataEntry.actions';
import { startRunRulesPostUpdateField } from '../../DataEntry';
import type { PluginContext } from '../../D2Form/FormFieldPlugin/FormFieldPlugin.types';

const convertFn = pipe(convertServerToClient, convertClientToView);

export const DataEntry = ({
    programAPI,
    ownerOrgUnitId,
    onCancel,
    onDisable,
    clientAttributesWithSubvalues,
    userRoles,
    modalState,
    trackedEntityInstanceId,
    onSaveSuccessActionType,
    onSaveErrorActionType,
    onSaveExternal,
    geometry,
    trackedEntityName,
    dataEntryFormConfig,
    readOnly,
    accessReadOnly,
}: Props) => {
    const dataEntryId = 'trackedEntityProfile';
    const itemId = 'edit';
    const dataEngine = useDataEngine();
    const querySingleResource = makeQuerySingleResource(dataEngine.query.bind(dataEngine));
    const dispatch = useDispatch();
    const [saveAttempted, setSaveAttempted] = useState(false);
    const [pendingSave, setPendingSave] = useState(false);
    const inProgressList = useSelector(
        (state: any) => state.dataEntriesInProgressList[`${dataEntryId}-${itemId}`] ?? [],
    );

    const onGetValidationContext = useCallback(
        () => ({
            programId: programAPI.id,
            orgUnitId: ownerOrgUnitId,
            trackedEntityInstanceId,
            trackedEntityTypeId: programAPI.trackedEntityType.id,
        }),
        [programAPI, ownerOrgUnitId, trackedEntityInstanceId],
    );

    const context = useLifecycle({
        programAPI,
        ownerOrgUnitId,
        clientAttributesWithSubvalues,
        userRoles,
        dataEntryId,
        itemId,
        geometry: geometry ?? null,
        dataEntryFormConfig,
        querySingleResource,
        onGetValidationContext,
    });
    const { formFoundation, enrollment } = context;
    const { formValidated, errorsMessages, warningsMessages } = useFormValidations(dataEntryId, itemId, saveAttempted);

    const pluginContext: PluginContext | undefined = useMemo(() => {
        const pluginContextData: any = {};

        if (enrollment?.enrolledAt) {
            pluginContextData.enrolledAt = {
                setDataEntryFieldValue: () => {
                    log.error('Cannot update enrolledAt from the profile widget. This field is read-only in this context.');
                },
                value: convertFn(enrollment.enrolledAt, dataElementTypes.DATE),
            };
        }

        if (enrollment?.occurredAt) {
            pluginContextData.occurredAt = {
                setDataEntryFieldValue: () => {
                    log.error('Cannot update occurredAt from the profile widget. This field is read-only in this context.');
                },
                value: convertFn(enrollment.occurredAt, dataElementTypes.DATE),
            };
        }

        return pluginContextData;
    }, [enrollment]);

    const onUpdateFormField = useCallback(
        (innerAction: any) => {
            const uid = uuid();
            dispatch(startRunRulesPostUpdateField(dataEntryId, itemId, uid));

            getUpdateFieldActions({ context, querySingleResource, onGetValidationContext, innerAction, uid }).then(
                (actions) => {
                    dispatch(actions);
                },
            );
        },
        [dispatch, querySingleResource, context, onGetValidationContext],
    );
    const onUpdateFormFieldAsync = useCallback(
        (innerAction: any) => {
            dispatch(innerAction);
        },
        [dispatch],
    );

    const handleSave = useCallback(() => {
        onDisable();
        dispatch(setTeiModalError(false));
        dispatch(
            updateTeiRequest({
                itemId,
                dataEntryId,
                ownerOrgUnitId,
                trackedEntityInstanceId,
                trackedEntityTypeId: programAPI.trackedEntityType.id,
                onSaveExternal,
                onSaveSuccessActionType,
                onSaveErrorActionType,
                formFoundation,
            }),
        );
    }, [
        dispatch,
        ownerOrgUnitId,
        trackedEntityInstanceId,
        programAPI,
        formFoundation,
        onSaveExternal,
        onSaveSuccessActionType,
        onSaveErrorActionType,
        onDisable,
    ]);

    useEffect(() => {
        if (pendingSave && inProgressList.length === 0) {
            setPendingSave(false);
            handleSave();
        }
    }, [pendingSave, inProgressList, handleSave]);

    const handleSaveAttempt = useCallback(() => {
        setSaveAttempted(true);

        if (!formValidated) return;

        if (inProgressList.length > 0) {
            onDisable();
            setPendingSave(true);
            return;
        }
        handleSave();
    }, [formValidated, inProgressList, onDisable, handleSave]);

    if (Object.entries(formFoundation).length === 0) {
        return null;
    }

    if (readOnly) {
        return (
            <DataEntryReadOnlyComponent
                dataEntryId={dataEntryId}
                onCancel={onCancel}
                saveAttempted={saveAttempted}
                trackedEntityName={trackedEntityName}
                formFoundation={formFoundation}
                onUpdateFormField={onUpdateFormField}
                onUpdateFormFieldAsync={onUpdateFormFieldAsync}
                onGetValidationContext={onGetValidationContext}
                ownerOrgUnitId={ownerOrgUnitId}
                pluginContext={pluginContext}
                accessReadOnly={accessReadOnly}
            />
        );
    }

    return (
        <DataEntryComponent
            dataEntryId={dataEntryId}
            onCancel={onCancel}
            onSave={handleSaveAttempt}
            saveAttempted={saveAttempted}
            trackedEntityName={trackedEntityName}
            formFoundation={formFoundation}
            program={programAPI}
            onUpdateFormField={onUpdateFormField}
            onUpdateFormFieldAsync={onUpdateFormFieldAsync}
            modalState={modalState}
            onGetValidationContext={onGetValidationContext}
            errorsMessages={errorsMessages}
            warningsMessages={warningsMessages}
            ownerOrgUnitId={ownerOrgUnitId}
            pluginContext={pluginContext}
            accessReadOnly={accessReadOnly}
        />
    );
};

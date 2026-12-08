import React, { useEffect, useRef } from 'react';
import { Button } from '@dhis2/ui';
import i18n from '@dhis2/d2-i18n';
import { NoticeBoxes } from './NoticeBoxes.container';
import type { PlainProps } from './dataEntry.types';
import { DataEntry } from '../../DataEntry';
import { DataEntryModalWrapper } from './DataEntryModalWrapper.component';
import { TEI_MODAL_STATE } from './dataEntry.actions';
import { getTermLabelFromProgram, LabelKeys } from '../../../customLabels';

export const DataEntryComponent = ({
    dataEntryId,
    onCancel,
    onSave,
    saveAttempted,
    onUpdateFormField,
    onUpdateFormFieldAsync,
    trackedEntityName,
    formFoundation,
    modalState,
    onGetValidationContext,
    errorsMessages,
    warningsMessages,
    ownerOrgUnitId,
    pluginContext,
    accessReadOnly,
    program,
}: PlainProps) => {
    const { enrollmentLabel } = getTermLabelFromProgram([LabelKeys.enrollmentSingular], { program });
    const pendingSave = useRef(false);

    useEffect(() => {
        if (pendingSave.current && modalState === TEI_MODAL_STATE.OPEN) {
            pendingSave.current = false;
            onSave();
        }
    }, [modalState, onSave]);

    return (
        <DataEntryModalWrapper
            onClose={onCancel}
            trackedEntityName={trackedEntityName}
            accessReadOnly={accessReadOnly}
            title={i18n.t('Edit {{trackedEntityName}}', { trackedEntityName, interpolation: { escapeValue: false } })}
            actions={
                <>
                    <Button onClick={onCancel} secondary>
                        {i18n.t('Cancel without saving')}
                    </Button>
                    {modalState === TEI_MODAL_STATE.OPEN_DISABLE && (
                        <Button loading primary>
                            {i18n.t('Loading...')}
                        </Button>
                    )}
                    {(modalState === TEI_MODAL_STATE.OPEN || modalState === TEI_MODAL_STATE.OPEN_ERROR) && (
                        <Button
                            onMouseDown={() => { pendingSave.current = true; }}
                            onClick={() => { pendingSave.current = false; onSave(); }}
                            primary
                        >
                            {i18n.t('Save changes')}
                        </Button>
                    )}
                </>
            }
        >
            {i18n.t(
                'Change information about this {{trackedEntityName}} here.',
                { trackedEntityName, interpolation: { escapeValue: false } },
            )}
            {' '}
            {i18n.t(
                'Information about this {{enrollmentLabel}} can be edited in the {{enrollmentLabel}} widget.',
                { enrollmentLabel },
            )}
            <DataEntry
                id={dataEntryId}
                formFoundation={formFoundation}
                saveAttempted={saveAttempted}
                onUpdateFormField={onUpdateFormField}
                onUpdateFormFieldAsync={onUpdateFormFieldAsync}
                onGetValidationContext={onGetValidationContext}
                orgUnitId={ownerOrgUnitId}
                pluginContext={pluginContext}
                fieldOptions={{ autoSelectSingleOrgUnit: false }}
            />
            <NoticeBoxes
                errorsMessages={errorsMessages}
                warningsMessages={warningsMessages}
                hasApiError={modalState === TEI_MODAL_STATE.OPEN_ERROR}
            />
        </DataEntryModalWrapper>
    );
};

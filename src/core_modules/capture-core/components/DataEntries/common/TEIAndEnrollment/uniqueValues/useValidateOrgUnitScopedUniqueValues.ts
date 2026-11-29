import { useEffect, useMemo } from 'react';
import { useDispatch, useStore } from 'react-redux';
import { useDataEngine } from '@dhis2/app-runtime';
import i18n from '@dhis2/d2-i18n';
import log from 'loglevel';
import { errorCreator } from 'capture-core-utils';
import { makeQuerySingleResource } from '../../../../../utils/api';
import { getValidators, validateValue } from '../../../../../utils/validation';
import type { ValidatorContainer } from '../../../../../utils/validation';
import { fieldsValidated } from '../../../../D2Form/asyncHandlerHOC/actions';
import { dataElementUniqueScope } from '../../../../../metaData';
import type { RenderFoundation } from '../../../../../metaData';

type Props = {
    formFoundation?: RenderFoundation | null;
    formId: string;
    orgUnitId?: string;
    programId?: string;
    trackedEntityTypeId?: string;
    teiId?: string;
    ready: boolean;
};

const getUiState = async (validators: Array<ValidatorContainer>, value: any, validationContext: any) => {
    try {
        const validation = await validateValue({ validators, value, validationContext });
        return { errorMessage: null, errorType: null, errorData: null, ...validation, touched: true };
    } catch (error) {
        log.error(errorCreator('Could not validate org unit scoped unique value')({ error }));
        return {
            valid: false,
            errorMessage: [i18n.t('error encountered during field validation')],
            errorType: i18n.t('error'),
            errorData: null,
            touched: true,
        };
    }
};

export const useValidateOrgUnitScopedUniqueValues = ({
    formFoundation,
    formId,
    orgUnitId,
    programId,
    trackedEntityTypeId,
    teiId,
    ready,
}: Props) => {
    const dispatch = useDispatch();
    const store = useStore();
    const dataEngine = useDataEngine();
    // Generated values are reserved as unique, so they are not checked again
    const orgUnitScopedDataElements = useMemo(() => (formFoundation?.getElements() ?? [])
        .filter(dataElement =>
            dataElement.unique?.scope === dataElementUniqueScope.ORGANISATION_UNIT && !dataElement.unique.generatable),
    [formFoundation]);

    useEffect(() => {
        if (!ready || !orgUnitId) {
            return undefined;
        }
        const getFormValues = () => (store.getState() as any).formsValues[formId] || {};
        const formValues = getFormValues();
        const dataElements = orgUnitScopedDataElements.filter(dataElement => formValues[dataElement.id]);
        if (dataElements.length === 0) {
            return undefined;
        }

        const request = { active: true };
        const querySingleResource = makeQuerySingleResource(dataEngine.query.bind(dataEngine));
        const validationContext = { programId, trackedEntityTypeId, trackedEntityInstanceId: teiId, orgUnitId };
        Promise.all(dataElements.map(async (dataElement) => {
            const value = formValues[dataElement.id];
            const validators = getValidators(dataElement, querySingleResource);
            return { id: dataElement.id, value, uiState: await getUiState(validators, value, validationContext) };
        }))
            .then((results) => {
                if (!request.active) {
                    return;
                }
                const currentFormValues = getFormValues();
                const fieldsUI = results
                    .filter(({ id, value }) => currentFormValues[id] === value)
                    .reduce((acc, { id, uiState }) => ({ ...acc, [id]: uiState }), {});
                dispatch(fieldsValidated(fieldsUI, formId, formId, []));
            })
            .catch((error) => {
                log.error(errorCreator('Could not validate org unit scoped unique values')({ error }));
            });

        return () => {
            request.active = false;
        };
    }, [
        ready,
        orgUnitId,
        orgUnitScopedDataElements,
        formId,
        programId,
        trackedEntityTypeId,
        teiId,
        store,
        dataEngine,
        dispatch,
    ]);
};

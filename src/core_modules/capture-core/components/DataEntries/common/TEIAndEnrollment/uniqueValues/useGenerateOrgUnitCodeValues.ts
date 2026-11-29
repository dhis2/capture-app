import { useEffect, useMemo, useRef } from 'react';
import { useDispatch, useStore } from 'react-redux';
import { useDataEngine } from '@dhis2/app-runtime';
import { v4 as uuid } from 'uuid';
import log from 'loglevel';
import { errorCreator } from 'capture-core-utils';
import { useCoreOrgUnit } from '../../../../../metadataRetrieval/coreOrgUnit';
import { makeQuerySingleResource } from '../../../../../utils/api';
import { getValidators, validateValue } from '../../../../../utils/validation';
import { updateFieldFromAsync } from '../../../../D2Form/asyncHandlerHOC/actions';
import type { DataElement, RenderFoundation } from '../../../../../metaData';
import { getGeneratedOrgUnitCodeValuesAsync } from './getGeneratedUniqueValuesAsync';

type Props = {
    formFoundation?: RenderFoundation | null;
    formId: string;
    orgUnitId?: string;
    ready: boolean;
};

const getUiState = async (dataElement: DataElement, value: any) => {
    if (value) {
        return { valid: true, errorMessage: null, errorType: null, errorData: null, touched: true };
    }
    return { ...await validateValue({ validators: getValidators(dataElement), value: null }), touched: false };
};

export const useGenerateOrgUnitCodeValues = ({ formFoundation, formId, orgUnitId, ready }: Props) => {
    const dispatch = useDispatch();
    const store = useStore();
    const dataEngine = useDataEngine();
    const generatedValuesRef = useRef<{ [id: string]: any }>({});
    const orgUnitCodeDataElements = useMemo(() => (formFoundation?.getElements() ?? [])
        .filter(dataElement => dataElement.unique?.generatable && dataElement.unique.usesOrgUnitCode),
    [formFoundation]);
    const { orgUnit } = useCoreOrgUnit(orgUnitCodeDataElements.length > 0 ? orgUnitId : undefined);
    const orgUnitCode = orgUnit?.code;

    useEffect(() => {
        if (!ready) {
            return undefined;
        }
        const formValues = (store.getState() as any).formsValues[formId] || {};
        const dataElements = orgUnitCodeDataElements.filter(({ id }) => (formValues[id] ?
            formValues[id] === generatedValuesRef.current[id] :
            !!orgUnitCode));
        if (dataElements.length === 0) {
            return undefined;
        }

        const request = { active: true };
        const querySingleResource = makeQuerySingleResource(dataEngine.query.bind(dataEngine));
        const valuesPromise = orgUnitCode ?
            getGeneratedOrgUnitCodeValuesAsync(dataElements, orgUnitCode, querySingleResource) :
            Promise.resolve(dataElements.map(dataElement => ({ dataElement, value: null })));
        valuesPromise
            .then(values => Promise.all(values
                .filter(({ dataElement, value }) => value || generatedValuesRef.current[dataElement.id])
                .map(async ({ dataElement, value }) => ({
                    id: dataElement.id,
                    value,
                    uiState: await getUiState(dataElement, value),
                }))))
            .then((results) => {
                if (!request.active) {
                    return;
                }
                results.forEach(({ id, value, uiState }) => {
                    generatedValuesRef.current[id] = value;
                    dispatch(updateFieldFromAsync(value, uiState, id, formId, formId, uuid()));
                });
            })
            .catch((error) => {
                log.error(errorCreator('Could not generate org unit code values')({ error }));
            });

        return () => {
            request.active = false;
        };
    }, [ready, orgUnitCode, orgUnitCodeDataElements, formId, store, dataEngine, dispatch]);
};

import { hasValue, isValidOrgUnit } from 'capture-core-utils/validators/form';
import i18n from '@dhis2/d2-i18n';

const validateOrgUnit = (value?: any) => isValidOrgUnit(value);

export const getOrgUnitValidatorContainers = (orgUnitLabel: string) => [
    {
        validator: hasValue,
        errorMessage: i18n.t('A value is required'),
    },
    {
        validator: validateOrgUnit,
        errorMessage: i18n.t('Please provide a valid {{orgUnitLabel}}', { orgUnitLabel }),
    },
];

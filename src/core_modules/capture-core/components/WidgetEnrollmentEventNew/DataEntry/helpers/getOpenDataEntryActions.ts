import { convertGeometryOut } from 'capture-core/components/DataEntries/converters';
import { loadNewDataEntry } from '../../../DataEntry/actions/dataEntryLoadNew.actions';
import { getCategoryOptionsValidatorContainers } from '../../../DataEntryDhis2Helpers';
import {
    getEventDateValidatorContainers,
    getOrgUnitValidatorContainers,
} from '../fieldValidators';
import { getNoteValidatorContainers } from '../fieldValidators/note.validatorContainersGetter';
import type { ProgramCategory } from '../../../WidgetEventSchedule/CategoryOptions/CategoryOptions.types';
import type { DataEntryPropToInclude } from '../../../DataEntry/actions/dataEntryLoad.utils';
import { getTermLabel, LabelKeys } from '../../../../customLabels';

const buildDataEntryPropsToInclude = (
    programId: string,
    orgUnitLabel: string,
    eventLabel: string,
    noteLabel: string,
): Array<DataEntryPropToInclude> => [
    {
        id: 'occurredAt',
        type: 'DATE',
        validatorContainers: getEventDateValidatorContainers(),
    },
    {
        id: 'orgUnit',
        type: 'ORGANISATION_UNIT',
        validatorContainers: getOrgUnitValidatorContainers(orgUnitLabel, programId),
    },
    {
        id: 'scheduledAt',
        type: 'DATE',
        validatorContainers: getEventDateValidatorContainers(),
    },
    {
        clientId: 'geometry',
        dataEntryId: 'geometry',
        onConvertOut: convertGeometryOut,
    },
    {
        id: 'note',
        type: 'TEXT',
        validatorContainers: getNoteValidatorContainers(eventLabel, noteLabel),
        clientIgnore: true,
    },
    {
        id: 'assignee',
        type: 'assignee',
    },
];

export const getOpenDataEntryActions =
    (
        dataEntryId: string,
        itemId: string,
        programId: string,
        programCategory?: ProgramCategory,
        orgUnit?: Record<string, unknown>,
    ) => {
        const defaultDataEntryValues = {
            orgUnit: orgUnit
                ? { id: orgUnit.id, name: orgUnit.name, path: orgUnit.path }
                : undefined,
        };
        const { orgUnitLabel, eventLabel, noteLabel } = getTermLabel(
            [LabelKeys.orgUnitSingular, LabelKeys.eventSingular, LabelKeys.noteSingular],
            { programId },
        );
        const dataEntryPropsToInclude = buildDataEntryPropsToInclude(
            programId,
            orgUnitLabel,
            eventLabel,
            noteLabel,
        );
        if (programCategory && programCategory.categories) {
            dataEntryPropsToInclude.push(...programCategory.categories.map(category => ({
                id: `attributeCategoryOptions-${category.id}`,
                type: 'TEXT',
                validatorContainers: getCategoryOptionsValidatorContainers(
                    { categories: programCategory.categories },
                    category.id,
                ),
            })));
        }
        return loadNewDataEntry(dataEntryId, itemId, dataEntryPropsToInclude, defaultDataEntryValues);
    };

import { programCollection } from 'capture-core/metaDataMemoryStores/programCollection/programCollection';
import { ofType } from 'redux-observable';
import { from } from 'rxjs';
import { map, switchMap, filter } from 'rxjs/operators';
import type { QueryClient } from '@tanstack/react-query';
import type { ReduxStore, EpicAction } from 'capture-core-utils/types';
import {
    resetProgramIdBase,
} from '../../ScopeSelector/QuickSelector/actions/QuickSelector.actions';
import { scopeSelectorActionTypes } from '../../ScopeSelector';
import { isProgramOrganisationUnit } from '../../../utils/cachedDataQueries';

const programShouldReset = async (
    queryClient: QueryClient,
    orgUnitId: string,
    currentlySelectedProgramId: string | null | undefined,
) => {
    if (!currentlySelectedProgramId) {
        return false;
    }

    const program = programCollection.get(currentlySelectedProgramId);
    if (!program) {
        return true;
    }

    return !isProgramOrganisationUnit({
        queryClient,
        programId: currentlySelectedProgramId,
        orgUnitId,
    });
};

export const resetProgramAfterSettingOrgUnitIfApplicableEpic = (
    action$: EpicAction<any>,
    store: ReduxStore,
    { queryClient },
) =>
    action$.pipe(
        ofType(
            scopeSelectorActionTypes.ORG_UNIT_ID_SET,
        ),
        switchMap(({ payload: { orgUnitId } }) => {
            const currentlySelectedProgramId = store.value.currentSelections.programId;

            return from(programShouldReset(queryClient, orgUnitId, currentlySelectedProgramId));
        }),
        filter(shouldReset => shouldReset),
        map(() => resetProgramIdBase()));


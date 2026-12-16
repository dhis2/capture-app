import { of, from } from 'rxjs';
import { ofType } from 'redux-observable';
import { filter, switchMap } from 'rxjs/operators';
import log from 'loglevel';
import i18n from '@dhis2/d2-i18n';
import { errorCreator } from 'capture-core-utils';
import type { Observable } from 'rxjs';
import {
    actionTypes as newRelationshipActionTypes,
} from '../newRelationship.actions';
import {
    initializeRegisterTei,
    initializeRegisterTeiFailed,
} from './registerTei.actions';
import {
    getTrackerProgramThrowIfNotFound,
    type TrackerProgram,
} from '../../../../metaData';
import { findModes } from '../findModes';
import { isProgramOrganisationUnit } from '../../../../utils/cachedDataQueries';

function getTrackerProgram(suggestedProgramId: string) {
    let trackerProgram: TrackerProgram | null = null;
    try {
        const program = getTrackerProgramThrowIfNotFound(suggestedProgramId);
        if (program.access.data.write) {
            trackerProgram = program;
        }
    } catch (error) {
        log.error(
            errorCreator('tracker program for id not found')({ suggestedProgramId, error }),
        );
        throw Error(i18n.t('Metadata error. see log for details'));
    }
    return trackerProgram;
}

export const openNewRelationshipRegisterTeiEpic = (action$: Observable<any>, store: any, { queryClient }) =>
    action$.pipe(
        ofType(newRelationshipActionTypes.SELECT_FIND_MODE),
        filter((action: any) => action.payload.findMode && action.payload.findMode === findModes.TEI_REGISTER),
        switchMap(() => {
            const state = store.value;
            const selectedRelationshipType = state.newRelationship.selectedRelationshipType;
            const { programId } = selectedRelationshipType.to;
            const { orgUnitId } = state.currentSelections;

            let trackerProgram: TrackerProgram | null = null;
            if (programId) {
                try {
                    trackerProgram = getTrackerProgram(programId);
                } catch (error) {
                    return Promise.resolve(initializeRegisterTeiFailed(String(error)));
                }
            }

            if (!trackerProgram) {
                return orgUnitId ?
                    of(initializeRegisterTei(null, state.organisationUnits[orgUnitId])) :
                    of(initializeRegisterTei(null));
            }

            return from(isProgramOrganisationUnit({
                queryClient,
                programId,
                orgUnitId,
            }).then(isProgramOrgUnit =>
                (isProgramOrgUnit ?
                    initializeRegisterTei(programId, state.organisationUnits[orgUnitId]) :
                    initializeRegisterTei(programId)),
            ));
        }));

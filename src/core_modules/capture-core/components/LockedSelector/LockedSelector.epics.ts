import i18n from '@dhis2/d2-i18n';
import { ofType } from 'redux-observable';
import type { EpicAction, ReduxStore } from 'capture-core-utils/types/global';
import { filter, map, concatMap } from 'rxjs/operators';
import { of, from } from 'rxjs';
import { isProgramOrganisationUnit } from '../../utils/cachedDataQueries';
import {
    lockedSelectorActionTypes,
    invalidSelectionsFromUrl,
    validSelectionsFromUrl,
    setCurrentOrgUnitBasedOnUrl,
    errorRetrievingOrgUnitBasedOnUrl,
    setEmptyOrgUnitBasedOnUrl,
    startLoading,
    completeUrlUpdate,
} from './LockedSelector.actions';
import { programCollection } from '../../metaDataMemoryStores';
import { getLocationPathname, pageFetchesOrgUnitUsingTheOldWay } from '../../utils/url';
import { getLocationQuery } from '../../utils/routing';
import { getCoreOrgUnit } from '../../metadataRetrieval/coreOrgUnit';
import { getTermLabel, LabelKeys } from '../../customLabels';

export const getOrgUnitDataBasedOnUrlUpdateEpic = (action$: EpicAction<any>, store: ReduxStore) =>
    action$.pipe(
        ofType(lockedSelectorActionTypes.FROM_URL_UPDATE),
        filter(action => action.payload.nextProps.orgUnitId),
        concatMap((action) => {
            const { organisationUnits } = store.value as any;
            const { orgUnitId, programId } = action.payload.nextProps;
            if (organisationUnits[orgUnitId]) {
                return of(completeUrlUpdate());
            }
            const { orgUnitLabel } = getTermLabel([LabelKeys.orgUnitSingular], { programId });
            return of(startLoading(), getCoreOrgUnit({
                orgUnitId,
                onSuccess: setCurrentOrgUnitBasedOnUrl,
                onError: () => errorRetrievingOrgUnitBasedOnUrl(
                    i18n.t('Could not get {{orgUnitLabel}}', { orgUnitLabel }),
                ),
            }));
        }),
    );

export const setOrgUnitDataEmptyBasedOnUrlUpdateEpic = (action$: EpicAction<any>) =>
    action$.pipe(
        ofType(lockedSelectorActionTypes.FROM_URL_UPDATE),
        filter(action => !action.payload.nextProps.orgUnitId),
        map(() => setEmptyOrgUnitBasedOnUrl()));

export const validateSelectionsBasedOnUrlUpdateEpic = (action$: EpicAction<any>, store: any, { queryClient }) =>
    action$.pipe(
        ofType(
            lockedSelectorActionTypes.FROM_URL_UPDATE_COMPLETE,
            lockedSelectorActionTypes.FETCH_ORG_UNIT_SUCCESS,
            lockedSelectorActionTypes.EMPTY_ORG_UNIT_SET,
        ),
        filter(() => {
            const pathname = getLocationPathname();
            return pageFetchesOrgUnitUsingTheOldWay(pathname.substring(1));
        }),
        concatMap(() => {
            const { programId, orgUnitId } = getLocationQuery();
            if (programId) {
                if (!programCollection.get(programId)) {
                    return of(invalidSelectionsFromUrl(i18n.t("Program doesn't exist")));
                }
                if (orgUnitId) {
                    return from(isProgramOrganisationUnit({ queryClient, programId, orgUnitId })
                        .then((isProgramOrgUnit) => {
                            if (!isProgramOrgUnit) {
                                const { orgUnitLabel } = getTermLabel([LabelKeys.orgUnitSingular], { programId });
                                return invalidSelectionsFromUrl(
                                    i18n.t('Selected program is invalid for selected {{orgUnitLabel}}', { orgUnitLabel }),
                                );
                            }
                            return validSelectionsFromUrl();
                        }),
                    );
                }
            }
            return of(validSelectionsFromUrl());
        }));

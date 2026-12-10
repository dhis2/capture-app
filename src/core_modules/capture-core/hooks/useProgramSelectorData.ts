import type { StorageController } from 'capture-core-utils/storage';
import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useIndexedDBQuery } from '../utils/reactQueryHelpers';
import {
    USER_METADATA_STORES,
    getUserMetadataStorageController,
    type CachedProgram,
} from '../storageControllers';
import { isProgramOrganisationUnit } from '../utils/cachedDataQueries';
import { buildIcon } from '../metaDataMemoryStoreBuilders/common/helpers';
import type { Icon } from '../metaData';

export type ProgramSelectorData = {
    id: string,
    name: string,
    icon: Icon,
    access: { data: { read: boolean, write: boolean } },
    trackedEntityTypeId: string | undefined,
    organisationUnits: { [id: string]: boolean },
}

const getCachedPrograms = (
    storageController: StorageController,
): Promise<Array<ProgramSelectorData>> =>
    storageController.getAll(
        USER_METADATA_STORES.PROGRAMS, {
            project: (cachedProgram: CachedProgram) => ({
                id: cachedProgram.id,
                name: cachedProgram.displayName,
                icon: buildIcon(cachedProgram.style),
                access: { data: { ...cachedProgram.access.data } },
                trackedEntityTypeId: cachedProgram.trackedEntityTypeId,
                organisationUnits: {},
            }),
        },
    );

const appendProgramOrgUnit = (
    queryClient: QueryClient,
    program: ProgramSelectorData,
    selectedOrgUnitId: string,
): Promise<ProgramSelectorData> =>
    isProgramOrganisationUnit({
        queryClient,
        programId: program.id,
        orgUnitId: selectedOrgUnitId,
    }).then(result => ({
        ...program,
        organisationUnits: { [selectedOrgUnitId]: result },
    }));

export const useProgramSelectorData = (selectedOrgUnitId: string | null | undefined): Array<ProgramSelectorData> => {
    const storageController = getUserMetadataStorageController();
    const queryClient = useQueryClient();
    const { data: programsArray } = useIndexedDBQuery(
        ['programSelectorPrograms', selectedOrgUnitId],
        () => getCachedPrograms(storageController).then(
            cachedPrograms => (selectedOrgUnitId ?
                Promise.all(cachedPrograms.map(program =>
                    appendProgramOrgUnit(queryClient, program, selectedOrgUnitId)),
                ) : cachedPrograms),
        ),
    );
    return programsArray || [];
};

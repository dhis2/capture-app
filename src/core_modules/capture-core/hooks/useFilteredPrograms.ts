import { useMemo } from 'react';
import { useProgramSelectorData, type ProgramSelectorData } from './useProgramSelectorData';

type UseFilteredProgramsInput = {
    orgUnitId: string | null;
    baselineFilter: (program: ProgramSelectorData) => boolean;
};

export const useFilteredPrograms = ({
    orgUnitId,
    baselineFilter,
}: UseFilteredProgramsInput) => {
    const programsArray = useProgramSelectorData(orgUnitId);

    const basePrograms = useMemo(
        () => programsArray.filter(program => baselineFilter(program)),
        [programsArray, baselineFilter],
    );

    const filteredPrograms = useMemo(
        () => basePrograms.filter(program => !orgUnitId || program.organisationUnits[orgUnitId]),
        [basePrograms, orgUnitId],
    );

    const isFiltered = basePrograms.length !== filteredPrograms.length;

    return {
        programs: filteredPrograms,
        isFiltered,
    };
};

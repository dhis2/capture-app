import type { Icon } from '../../../../metaData';
import type { ProgramSelectorData } from '../../../../hooks/useProgramSelectorData';


const getOptionsFromPrograms = (
    programs: Array<ProgramSelectorData>,
): Array<{
    value: string;
    label: string;
    icon?: Icon;
}> =>
    programs.map(program => ({
        label: program.name,
        value: program.id,
        icon: program.icon,
    }));

export const getOptions = (programsArray: Array<ProgramSelectorData>, selectedOrgUnitId?: string) => {
    const programOptions = selectedOrgUnitId
        ? getOptionsFromPrograms(
            programsArray.filter(program => program.organisationUnits[selectedOrgUnitId] && program.access.data.read),
        )
        : getOptionsFromPrograms(programsArray.filter(program => program.access.data.read));

    return programOptions;
};

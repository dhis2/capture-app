import React, { useMemo } from 'react';
import { withStyles, type WithStyles } from 'capture-core-utils/styles';
import i18n from '@dhis2/d2-i18n';
import { LinkButton } from '../../../../../Buttons/LinkButton.component';
import { useFilteredPrograms } from '../../../../../../hooks/useFilteredPrograms';
import {
    SingleSelectField,
    withSelectSingleTranslations,
    withFocusSaver,
    withDefaultFieldContainer,
    withLabel,
    withFilterProps,
} from '../../../../../FormFields/New';
import { NonBundledDhis2Icon } from '../../../../../NonBundledDhis2Icon';
import type { ProgramSelectorData } from '../../../../../../hooks/useProgramSelectorData';

const getStyles = (theme: any) => ({
    iconContainer: {
        display: 'flex',
        alignItems: 'center',
        paddingInlineEnd: 5,
    },
    icon: {
        width: 22,
        height: 22,
        borderRadius: 2,
    },
    isFilteredContainer: {
        fontSize: 12,
        color: theme.palette.grey.dark,
        paddingTop: 5,
    },
    isFilteredLink: {
        paddingInlineStart: 2,
        backgroundColor: 'inherit',
    },
});

type Props = {
    orgUnitId: string | null;
    value: string;
    trackedEntityTypeId: string;
    onUpdateSelectedProgram: (programId: string) => void;
    onClearFilter: () => void;
} & WithStyles<typeof getStyles>;

export const ProgramSelector = ({
    orgUnitId,
    trackedEntityTypeId,
    classes,
    onUpdateSelectedProgram,
    onClearFilter,
    ...passOnProps
}: Props) => {
    const { programs, isFiltered } = useFilteredPrograms({
        orgUnitId,
        baselineFilter: (program: ProgramSelectorData) =>
            program.trackedEntityTypeId === trackedEntityTypeId &&
            program.access.data.write,
    });

    const { options } = useMemo(
        () => ({
            options: programs.map(program => ({
                label: program.name,
                value: program.id,
                icon: program.icon ? (<NonBundledDhis2Icon
                    name={program.icon.name || 'clinical_fe_outline'}
                    color={program.icon.color || '#e0e0e0'}
                    alternativeText={program.icon.name}
                    width={22}
                    height={22}
                    cornerRadius={2}
                />) : null,
            })),
        }),
        [programs],
    );

    return (
        <div>
            <SingleSelectField
                options={options}
                required={false}
                onChange={onUpdateSelectedProgram}
                {...passOnProps as any}
            />
            {isFiltered &&
                <div className={classes.isFilteredContainer}>
                    {i18n.t('Some programs are being filtered.')}
                    <LinkButton
                        className={classes.isFilteredLink}
                        onClick={onClearFilter}
                    >
                        {i18n.t('Show all')}
                    </LinkButton>
                </div>
            }
        </div>
    );
};

export const ComposedProgramSelector =
    withFocusSaver()(
        withDefaultFieldContainer()(
            withLabel({
                onGetCustomFieldLabeClass: (props: any) =>
                    props.programLabelClass,
            })(
                withFilterProps((props: any) => {
                    const { programLabelClass, ...passOnProps } = props;
                    return passOnProps;
                })(
                    withSelectSingleTranslations()(
                        withStyles(getStyles)(
                            ProgramSelector,
                        ),
                    ),
                ),
            ),
        ),
    );

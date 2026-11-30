import React from 'react';
import type { ComponentType } from 'react';
import type { RenderFoundation } from '../../metaData';
import { statusTypes } from '../../events/statusTypes';
import { addEventSaveTypes } from '../WidgetEnrollmentEventNew/DataEntry/addEventSaveTypes';
import { relatedStageActions } from '../WidgetRelatedStages';
import type { RelatedStageRefPayload } from '../WidgetRelatedStages';

type Props = {
    onSave: (eventId: string, dataEntryId: string, formFoundation: RenderFoundation, saveType?: string) => void;
    onSaveAndAskToCreateNew: (eventId: string, dataEntryId: string, formFoundation: RenderFoundation) => void;
    allowGenerateNextVisit?: boolean;
    askCompleteEnrollmentOnEventComplete?: boolean;
    availableProgramStages?: Array<Record<string, any>>;
    isCompleted?: boolean;
    eventStatus?: string;
    relatedStageRef?: { current: RelatedStageRefPayload | null };
};

const getAskToCreateNew = (InnerComponent: ComponentType<any>) => (props: Props) => {
    const {
        onSave,
        onSaveAndAskToCreateNew,
        isCompleted,
        ...passOnProps
    } = props;
    const {
        allowGenerateNextVisit,
        askCompleteEnrollmentOnEventComplete,
        availableProgramStages,
        eventStatus,
        relatedStageRef,
    } = passOnProps;

    const handleOnSave = (
        eventId: string,
        dataEntryId: string,
        formFoundation: RenderFoundation,
        saveType?: string,
    ) => {
        const { linkMode } = relatedStageRef?.current?.getLinkedStageValues() ?? {};
        const isCompletingEvent = (isCompleted || saveType === addEventSaveTypes.COMPLETE) &&
            eventStatus !== statusTypes.COMPLETED;
        const shouldAskToCreateNew = allowGenerateNextVisit &&
            !!availableProgramStages?.length &&
            isCompletingEvent &&
            !askCompleteEnrollmentOnEventComplete &&
            linkMode !== relatedStageActions.ENTER_DATA;

        if (shouldAskToCreateNew) {
            onSaveAndAskToCreateNew(eventId, dataEntryId, formFoundation);
        } else {
            onSave(eventId, dataEntryId, formFoundation, saveType);
        }
    };

    return (
        <InnerComponent
            {...passOnProps}
            onSave={handleOnSave}
        />
    );
};

export const withAskToCreateNew = () => (InnerComponent: ComponentType<any>) =>
    getAskToCreateNew(InnerComponent);

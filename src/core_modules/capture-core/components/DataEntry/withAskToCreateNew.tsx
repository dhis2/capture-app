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

const getAskToCreateNew = (InnerComponent: ComponentType<any>) => ({
    onSave,
    onSaveAndAskToCreateNew,
    isCompleted,
    ...passOnProps
}: Props) => {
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

        if (
            allowGenerateNextVisit &&
            availableProgramStages?.length &&
            isCompletingEvent &&
            !askCompleteEnrollmentOnEventComplete &&
            linkMode !== relatedStageActions.ENTER_DATA
        ) {
            onSaveAndAskToCreateNew(eventId, dataEntryId, formFoundation);
            return;
        }
        onSave(eventId, dataEntryId, formFoundation, saveType);
    };

    return <InnerComponent {...passOnProps} onSave={handleOnSave} />;
};

export const withAskToCreateNew = () => (InnerComponent: ComponentType<any>) =>
    getAskToCreateNew(InnerComponent);

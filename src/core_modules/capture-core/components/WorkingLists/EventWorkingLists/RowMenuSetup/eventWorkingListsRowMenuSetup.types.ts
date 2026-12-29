import type { EventWorkingListsViewMenuSetupOutputProps } from '../ViewMenuSetup';
import type { CustomRowMenuContents } from '../../WorkingListsBase';
import type { EventRecords } from '../../EventWorkingListsCommon';

type ExtractedProps = {
    onDeleteEvent: (eventId: string) => void,
    onRefreshList: () => void,
    records?: EventRecords,
    stageId?: string,
};

type RestProps = Omit<EventWorkingListsViewMenuSetupOutputProps, keyof ExtractedProps>;

export type Props = RestProps & ExtractedProps;

export type EventWorkingListsRowMenuSetupOutputProps = RestProps & {
    customRowMenuContents: CustomRowMenuContents,
};

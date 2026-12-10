import type { DataSource } from '../../WorkingListsBase';
import type { EventRecords, EventWorkingListsColumnConfigs } from '../../EventWorkingListsCommon';
import type { CurrentViewChangesResolverOutputProps } from '../CurrentViewChangesResolver';

type ExtractedProps = {
    records?: EventRecords,
    columns: EventWorkingListsColumnConfigs,
    recordsOrder?: Array<string>,
};

type OptionalExtractedProps = {
    records: EventRecords,
    recordsOrder: Array<string>,
};
type RestProps = Omit<CurrentViewChangesResolverOutputProps & OptionalExtractedProps,
keyof (ExtractedProps & OptionalExtractedProps)>;

export type Props = RestProps & ExtractedProps;

export type EventWorkingListsDataSourceSetupOutputProps = RestProps & {
    columns: EventWorkingListsColumnConfigs,
    dataSource?: DataSource,
    records?: EventRecords,
    rowIdKey: string,
};

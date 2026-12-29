import React, { useMemo, useState, useEffect } from 'react';
import type { ComponentType } from 'react';
import L from 'leaflet';
import { useApiMetadataQuery } from 'capture-core/utils/reactQueryHelpers';

type Props = {
    orgUnitId: string | null;
};

const DEFAULT_CENTER = [51.505, -0.09];

const getGeometryCenter = ({ coordinates, type }: { coordinates: any[], type: string }) => {
    const bounds = L.geoJSON({ type, coordinates }).getBounds();
    if (!bounds.isValid()) return DEFAULT_CENTER;
    const { lat, lng } = bounds.getCenter();
    return [lat, lng];
};

const getCenterPoint = (InnerComponent: ComponentType<any>) => ({ orgUnitId, ...passOnProps }: Props) => {
    const [orgUnitFetchId, setOrgUnitFetchId] = useState(orgUnitId);
    const [fetchEnabled, setFetchEnabled] = useState(false);

    useEffect(() => {
        setOrgUnitFetchId(orgUnitId);
    }, [orgUnitId]);

    const queryKey = ['organisationUnit', 'geometry', orgUnitFetchId];
    const queryFn = {
        resource: 'organisationUnits',
        id: () => orgUnitFetchId,
        params: {
            fields: 'geometry,parent',
        },
    };
    const queryOptions = useMemo(
        () => ({ enabled: Boolean(orgUnitFetchId) && fetchEnabled }),
        [fetchEnabled, orgUnitFetchId],
    );

    const { data }: any = useApiMetadataQuery(queryKey, queryFn, queryOptions);

    useEffect(() => {
        if (data?.parent && !data?.geometry) {
            setOrgUnitFetchId(data.parent.id);
        }
    }, [data]);

    const center = useMemo(() => {
        if (!orgUnitFetchId) {
            return DEFAULT_CENTER;
        }
        if (data) {
            if (data.geometry) {
                return getGeometryCenter(data.geometry);
            }
            if (data.parent) {
                return null;
            }
            return DEFAULT_CENTER;
        }
        return null;
    }, [data, orgUnitFetchId]);

    const onOpenMap = (hasValue) => {
        setFetchEnabled(!hasValue);
    };

    const onCloseMap = () => {
        setFetchEnabled(false);
    };

    return (
        <InnerComponent
            {...passOnProps}
            center={center}
            onOpenMap={onOpenMap}
            onCloseMap={onCloseMap}
        />
    );
};

export const withCenterPoint = () => (InnerComponent: ComponentType<any>) => getCenterPoint(InnerComponent);

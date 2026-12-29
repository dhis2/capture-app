import { useMemo, useState, useEffect } from 'react';
import L from 'leaflet';
import { useApiMetadataQuery } from 'capture-core/utils/reactQueryHelpers';

const DEFAULT_CENTER: [number, number] = [51.505, -0.09];

type GeometryData = {
    coordinates: any[];
    type: string;
};

type OrgUnitData = {
    geometry?: GeometryData;
    parent?: {
        id: string;
    };
};

const getGeometryCenter = ({ coordinates, type }: GeometryData): [number, number] => {
    const bounds = L.geoJSON({ type, coordinates }).getBounds();
    if (!bounds.isValid()) return DEFAULT_CENTER;
    const { lat, lng } = bounds.getCenter();
    return [lat, lng];
};

export const useCenterPoint = (orgUnitId: string, storedCenter: [number, number] | null | undefined) => {
    const [orgUnitKey, setOrgUnitKey] = useState(orgUnitId);
    const queryKey = ['organisationUnit', 'geometry', orgUnitKey];
    const queryFn = {
        resource: 'organisationUnits',
        id: () => orgUnitKey,
        params: {
            fields: 'geometry,parent',
        },
    };
    const queryOptions = { enabled: !storedCenter && Boolean(orgUnitId) };
    const { data, isInitialLoading } = useApiMetadataQuery(queryKey, queryFn, queryOptions);

    useEffect(() => {
        if (data) {
            const { geometry, parent } = data as OrgUnitData;
            if (!geometry && parent?.id) {
                setOrgUnitKey(parent.id);
            }
        }
    }, [data]);

    const center = useMemo(() => {
        if (data) {
            const { geometry, parent } = data as OrgUnitData;
            if (geometry) {
                return getGeometryCenter(geometry);
            }
            if (parent?.id) {
                return undefined;
            }
            return DEFAULT_CENTER;
        }
        return undefined;
    }, [data]);

    if (storedCenter) {
        return {
            center: storedCenter,
        };
    }

    return {
        center,
        loading: isInitialLoading,
    };
};

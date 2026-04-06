import axios from 'axios';

const STAC_SEARCH_URL =
    'https://planetarycomputer.microsoft.com/api/stac/v1/search';

export interface StacItem {
    id: string;
    type: string;
    collection: string;
    geometry: GeoJSON.Geometry;
    bbox: [number, number, number, number];
    properties: Record<string, unknown>;
    assets: Record<
        string,
        { href: string; type: string; title?: string; roles?: string[] }
    >;
}

export interface StacSearchResult {
    type: 'FeatureCollection';
    features: StacItem[];
    context?: {
        returned: number;
        matched: number;
    };
}

interface PlanetaryComputerSearchParams {
    bbox: [number, number, number, number]; // [minLon, minLat, maxLon, maxLat]
    dateStart?: Date;
    dateEnd?: Date;
    maxCloudCover?: number;
    limit?: number;
}

/**
 * Search Planetary Computer STAC API for Sentinel-2 L2A scenes.
 * Defaults to the last 2 years and a cloud cover threshold of 20%.
 */
export async function searchSentinel2Scenes(
    params: PlanetaryComputerSearchParams,
): Promise<StacItem[]> {
    const now = params.dateEnd ?? new Date();
    const twoYearsAgo =
        params.dateStart ??
        new Date(now.getTime() - 2 * 365 * 24 * 60 * 60 * 1000);

    const datetimeRange = `${twoYearsAgo.toISOString().slice(0, 10)}T00:00:00Z/${now.toISOString().slice(0, 10)}T23:59:59Z`;

    const body = {
        collections: ['sentinel-2-l2a'],
        bbox: params.bbox,
        datetime: datetimeRange,
        query: {
            'eo:cloud_cover': {
                lt: params.maxCloudCover ?? 20,
            },
        },
        limit: params.limit ?? 10,
        sortby: [
            {
                field: 'properties.datetime',
                direction: 'desc',
            },
        ],
    };

    const response = await axios.post<StacSearchResult>(STAC_SEARCH_URL, body, {
        headers: {
            'Content-Type': 'application/json',
        },
    });

    return response.data.features;
}

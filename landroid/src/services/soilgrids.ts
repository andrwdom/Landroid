import axios from 'axios';

const SOILGRIDS_BASE = 'https://rest.isric.org/soilgrids/v2.0/properties/query';

export interface SoilGridsResult {
    ph: number;
    organicCarbon: number; // g/kg
    clay: number; // g/kg
}

interface SoilGridsLayer {
    name: string;
    depths: {
        label: string;
        values: {
            mean: number | null;
        };
    }[];
}

interface SoilGridsResponse {
    properties: {
        layers: SoilGridsLayer[];
    };
}

/**
 * Fetch soil properties from ISRIC SoilGrids v2 for a given lat/lng.
 * Queries pH (in H₂O), soil organic carbon, and clay content at 0-5 cm depth.
 */
export async function fetchSoilData(
    lat: number,
    lon: number,
): Promise<SoilGridsResult> {
    const response = await axios.get<SoilGridsResponse>(SOILGRIDS_BASE, {
        params: {
            lon,
            lat,
            property: ['phh2o', 'soc', 'clay'],
            depth: '0-5cm',
            value: 'mean',
        },
    });

    const layers = response.data.properties.layers;

    const getValue = (name: string): number => {
        const layer = layers.find((l) => l.name === name);
        if (!layer) throw new Error(`SoilGrids layer not found: ${name}`);
        const rawMean = layer.depths[0]?.values?.mean;
        if (rawMean === null || rawMean === undefined) {
            throw new Error(`SoilGrids returned null for: ${name}`);
        }
        return rawMean;
    };

    // SoilGrids returns pH * 10, SOC in dg/kg, clay in g/kg
    return {
        ph: getValue('phh2o') / 10,
        organicCarbon: getValue('soc') / 10, // convert dg/kg → g/kg
        clay: getValue('clay'),
    };
}

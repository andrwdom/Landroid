import React from 'react';

export interface AuroraBackgroundProps {
    colorStops?: [string, string, string];
    amplitude?: number;
    blend?: number;
    speed?: number;
}

export default function AuroraBackground(props: AuroraBackgroundProps): React.JSX.Element;

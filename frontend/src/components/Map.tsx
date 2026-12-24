import React from 'react';
import { Map as MapLibre } from '@vis.gl/react-maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { MAP_STYLE_URL } from '@/lib/openMap';

const MapComponent: React.FC = () => (
  <div className="w-full h-full min-h-[300px] md:min-h-[400px] overflow-hidden relative bg-muted/20">
    {/* TODO: Implement map click handler to add pins, and render saved location pins */}
    <MapLibre
      initialViewState={{ latitude: 48.8588377, longitude: 2.2770206, zoom: 11 }}
      mapStyle={MAP_STYLE_URL}
    />
  </div>
);

export default MapComponent;

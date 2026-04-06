/**
 * Full MapLibre GL JS HTML string rendered inside a react-native-webview.
 *
 * Layers:
 *  - satellite   : ArcGIS World Imagery raster tiles (base layer)
 *  - boundary    : GeoJSON fill + stroke, colour #E8341C
 *  - ndvi        : Raster-color ramp red→yellow→green driven by a COG URL
 *
 * Two-way postMessage bridge:
 *  RN  → WebView  ADD_BOUNDARY  { geojson: GeoJSON.Feature }
 *  RN  → WebView  TOGGLE_LAYER  { layerId: string, visible: boolean }
 *  WebView → RN   MAP_READY     (sent once on map 'load' event)
 */

export const MAP_HTML = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Landroid Map</title>
  <link
    rel="stylesheet"
    href="https://unpkg.com/maplibre-gl@3.6.2/dist/maplibre-gl.css"
  />
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body, #map { width: 100%; height: 100%; }
  </style>
</head>
<body>
  <div id="map"></div>

  <script src="https://unpkg.com/maplibre-gl@3.6.2/dist/maplibre-gl.js"></script>
  <script>
    // -------------------------------------------------------
    // Helpers
    // -------------------------------------------------------
    function postToRN(payload) {
      try {
        window.ReactNativeWebView.postMessage(JSON.stringify(payload));
      } catch (e) {
        // Running in a plain browser during development — ignore
      }
    }

    // -------------------------------------------------------
    // Map initialisation
    // -------------------------------------------------------
    var map = new maplibregl.Map({
      container: 'map',
      style: {
        version: 8,
        sources: {
          satellite: {
            type: 'raster',
            tiles: [
              'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
            ],
            tileSize: 256,
            attribution: 'Tiles &copy; Esri — Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
            maxzoom: 19
          }
        },
        layers: [
          {
            id: 'satellite',
            type: 'raster',
            source: 'satellite',
            minzoom: 0,
            maxzoom: 22
          }
        ]
      },
      center: [78.9629, 20.5937], // Default: India centre
      zoom: 4,
      attributionControl: false
    });

    map.addControl(new maplibregl.NavigationControl(), 'top-right');

    // -------------------------------------------------------
    // After style loads — add boundary + NDVI placeholder sources
    // -------------------------------------------------------
    map.on('load', function () {
      // ---- Boundary source (empty until ADD_BOUNDARY received) ----
      map.addSource('boundary-source', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] }
      });

      map.addLayer({
        id: 'boundary-fill',
        type: 'fill',
        source: 'boundary-source',
        paint: {
          'fill-color': '#E8341C',
          'fill-opacity': 0.15
        }
      });

      map.addLayer({
        id: 'boundary-stroke',
        type: 'line',
        source: 'boundary-source',
        paint: {
          'line-color': '#E8341C',
          'line-width': 2.5
        }
      });

      // ---- NDVI raster-color layer (placeholder COG-style raster) ----
      // The tile URL below is a placeholder. Replace with a signed COG/XYZ URL
      // from Planetary Computer or a tile server in production.
      map.addSource('ndvi-source', {
        type: 'raster',
        tiles: [
          'https://planetarycomputer.microsoft.com/api/data/v1/mosaic/tiles/{z}/{x}/{y}?collection=sentinel-2-l2a&assets=B08,B04&expression=(B08-B04)/(B08+B04)&rescale=-1,1&colormap_name=rdylgn'
        ],
        tileSize: 256,
        maxzoom: 18
      });

      map.addLayer({
        id: 'ndvi',
        type: 'raster',
        source: 'ndvi-source',
        paint: {
          'raster-opacity': 0.75,
          // MapLibre raster-color NDVI ramp: red (-1) → yellow (0) → green (1)
          'raster-color': [
            'interpolate',
            ['linear'],
            ['raster-value'],
            -1,   'rgb(215, 25, 28)',
            -0.5, 'rgb(253, 174, 97)',
            0,    'rgb(255, 255, 191)',
            0.5,  'rgb(166, 217, 106)',
            1,    'rgb(26, 150, 65)'
          ],
          'raster-color-range': [-1, 1]
        },
        layout: { visibility: 'none' } // hidden by default until toggled
      });

      // Notify React Native that the map is ready
      postToRN('MAP_READY');
    });

    // -------------------------------------------------------
    // Message listener — receive commands from React Native
    // -------------------------------------------------------
    function handleMessage(event) {
      var raw = event.data;
      if (!raw) return;

      var msg;
      try {
        msg = typeof raw === 'string' ? JSON.parse(raw) : raw;
      } catch (e) {
        return;
      }

      switch (msg.type) {
        // RN sends: { type: 'ADD_BOUNDARY', geojson: GeoJSON.Feature }
        case 'ADD_BOUNDARY': {
          var source = map.getSource('boundary-source');
          if (source && msg.geojson) {
            source.setData(msg.geojson);

            // Fly to boundary centroid if coordinates exist
            if (
              msg.geojson.geometry &&
              msg.geojson.geometry.type === 'Polygon' &&
              msg.geojson.geometry.coordinates.length > 0
            ) {
              var coords = msg.geojson.geometry.coordinates[0];
              var lngs = coords.map(function (c) { return c[0]; });
              var lats = coords.map(function (c) { return c[1]; });
              var minLng = Math.min.apply(null, lngs);
              var maxLng = Math.max.apply(null, lngs);
              var minLat = Math.min.apply(null, lats);
              var maxLat = Math.max.apply(null, lats);
              map.fitBounds(
                [[minLng, minLat], [maxLng, maxLat]],
                { padding: 40, maxZoom: 16, duration: 800 }
              );
            }
          }
          break;
        }

        // RN sends: { type: 'TOGGLE_LAYER', layerId: string, visible: boolean }
        case 'TOGGLE_LAYER': {
          if (msg.layerId && map.getLayer(msg.layerId) !== undefined) {
            map.setLayoutProperty(
              msg.layerId,
              'visibility',
              msg.visible ? 'visible' : 'none'
            );

            // For boundary, toggle both fill and stroke together
            if (msg.layerId === 'boundary') {
              ['boundary-fill', 'boundary-stroke'].forEach(function (id) {
                if (map.getLayer(id)) {
                  map.setLayoutProperty(
                    id,
                    'visibility',
                    msg.visible ? 'visible' : 'none'
                  );
                }
              });
            }
          }
          break;
        }

        default:
          break;
      }
    }

    // Support both Android (document) and iOS (window) message events
    document.addEventListener('message', handleMessage);
    window.addEventListener('message', handleMessage);
  </script>
</body>
</html>
`;

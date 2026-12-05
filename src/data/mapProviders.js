/**
 * Map Tile Providers & Google Maps Helpers
 */

export const MAP_PROVIDERS = {
  osm: {
    id: 'osm',
    name: 'OpenStreetMap',
    label: 'OpenStreetMap (Fallback)',
    icon: 'Map',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    options: {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
      maxZoom: 19
    }
  },
  dark: {
    id: 'dark',
    name: 'Dark Canvas',
    label: 'Dark Mode',
    icon: 'Moon',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    options: {
      attribution: '&copy; <a href="https://www.esri.com/" target="_blank" rel="noreferrer">Esri</a>, HERE, Garmin',
      maxZoom: 16
    }
  },
  google_roadmap: {
    id: 'google_roadmap',
    name: 'Google Maps Road',
    label: 'Google Roadmap',
    icon: 'Map',
    url: 'https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
    options: {
      attribution: '&copy; <a href="https://maps.google.com" target="_blank" rel="noreferrer">Google Maps</a>',
      subdomains: ['0', '1', '2', '3'],
      maxZoom: 20
    }
  },
  google_hybrid: {
    id: 'google_hybrid',
    name: 'Google Satellite',
    label: 'Google Satellite',
    icon: 'Globe',
    url: 'https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    options: {
      attribution: '&copy; <a href="https://maps.google.com" target="_blank" rel="noreferrer">Google Maps</a>',
      subdomains: ['0', '1', '2', '3'],
      maxZoom: 20
    }
  },
  google_terrain: {
    id: 'google_terrain',
    name: 'Google Terrain',
    label: 'Google Terrain',
    icon: 'Mountain',
    url: 'https://mt{s}.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
    options: {
      attribution: '&copy; <a href="https://maps.google.com" target="_blank" rel="noreferrer">Google Maps</a>',
      subdomains: ['0', '1', '2', '3'],
      maxZoom: 20
    }
  },
  google_traffic: {
    id: 'google_traffic',
    name: 'Google Traffic',
    label: 'Google Live Traffic',
    icon: 'Activity',
    url: 'https://mt{s}.google.com/vt/lyrs=m,traffic&x={x}&y={y}&z={z}',
    options: {
      attribution: '&copy; <a href="https://maps.google.com" target="_blank" rel="noreferrer">Google Maps</a>',
      subdomains: ['0', '1', '2', '3'],
      maxZoom: 20
    }
  }
};

/**
 * Returns a direct Google Maps search / navigation URL for coordinates
 */
export function getGoogleMapsUrl(lat, lng, queryName = '') {
  const query = queryName ? `${encodeURIComponent(queryName)}&query=${lat},${lng}` : `${lat},${lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

/**
 * Returns a Google Maps directions URL destination
 */
export function getGoogleMapsDirectionsUrl(lat, lng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

/**
 * Returns a Google Street View panorama URL
 */
export function getGoogleStreetViewUrl(lat, lng) {
  return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}`;
}

/**
 * Returns an embeddable Google Maps iframe URL (zero-key required)
 * mode: 'm' (roadmap) | 'k' (satellite)
 */
export function getGoogleMapsEmbedUrl(lat, lng, mode = 'k', zoom = 16) {
  return `https://maps.google.com/maps?q=${lat},${lng}&t=${mode}&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
}

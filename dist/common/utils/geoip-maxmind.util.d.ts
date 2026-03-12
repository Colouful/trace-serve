interface GeoIPResult {
    country?: string;
    region?: string;
    city?: string;
}
export declare function getGeoIPFromMaxMind(ip: string): Promise<GeoIPResult>;
export {};

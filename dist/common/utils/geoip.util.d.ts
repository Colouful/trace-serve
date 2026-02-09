interface GeoIPResult {
    country?: string;
    region?: string;
    city?: string;
}
export declare function getGeoIP(ip: string): Promise<GeoIPResult>;
export declare function getGeoIPWithCache(ip: string): Promise<GeoIPResult>;
export {};

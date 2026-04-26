const EARTH_RADIUS_KM = 6371;

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function getDistanceKm(
  fromLat: number,
  fromLon: number,
  toLat: number,
  toLon: number,
): number {
  const dLat = degToRad(toLat - fromLat);
  const dLon = degToRad(toLon - fromLon);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(degToRad(fromLat)) * Math.cos(degToRad(toLat)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

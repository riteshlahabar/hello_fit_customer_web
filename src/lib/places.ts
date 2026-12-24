// The places HelloFit serves, for the home search box and Find a Trainer.
//
// Cities and areas are Masters in the admin panel. Both come as one flat list
// because the design has one "Where?" field and one location dropdown, and a
// visitor should not have to know which of the two they typed.

import { apiGet } from './api';

/** An area, or a whole city when `areaId` is not set. */
export interface Place {
  /** The area's id, or the city's. */
  id: string;
  name: string;
  /** What the lists show: "Pune" for a city, "Kothrud, Pune" for an area. */
  label: string;
  cityId: string;
  areaId?: string;
}

interface ApiCity {
  id: string;
  name: string;
  state: string | null;
}

interface ApiArea {
  id: string;
  name: string;
  cityId: string;
}

/** Each city followed by its areas. Pure, so it can be tested without an API. */
export function toPlaces(cities: ApiCity[], areas: ApiArea[]): Place[] {
  return cities.flatMap((city) => {
    // Two cities may share a name in different states; the state tells them apart.
    const shared = cities.filter((row) => row.name === city.name).length > 1;
    const label = shared && city.state ? `${city.name}, ${city.state}` : city.name;

    return [
      { id: city.id, name: city.name, label, cityId: city.id },
      ...areas
        .filter((area) => area.cityId === city.id)
        .map((area) => ({
          id: area.id,
          name: area.name,
          label: `${area.name}, ${label}`,
          cityId: city.id,
          areaId: area.id,
        })),
    ];
  });
}

/**
 * Null when the lists could not be loaded, which is not the same as serving
 * nowhere: nobody may be told "we are not there" because a request failed.
 */
export async function listPlaces(): Promise<Place[] | null> {
  const [cities, areas] = await Promise.all([
    apiGet<ApiCity[]>('/serviceability/cities'),
    apiGet<ApiArea[]>('/serviceability/areas'),
  ]);

  return cities && areas ? toPlaces(cities, areas) : null;
}

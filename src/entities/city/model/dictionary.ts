export interface City {
  name: string;
  region: string;
}

/** Словарь городов (мок; используется фильтрами и MSW-фикстурами). */
export const CITY_DICTIONARY: City[] = [
  { name: "Москва", region: "Московская область" },
  { name: "Санкт-Петербург", region: "Ленинградская область" },
  { name: "Пермь", region: "Пермский край" },
  { name: "Екатеринбург", region: "Свердловская область" },
  { name: "Новосибирск", region: "Новосибирская область" },
  { name: "Казань", region: "Республика Татарстан" },
  { name: "Нижний Новгород", region: "Нижегородская область" },
  { name: "Самара", region: "Самарская область" },
  { name: "Уфа", region: "Республика Башкортостан" },
  { name: "Ростов-на-Дону", region: "Ростовская область" },
  { name: "Краснодар", region: "Краснодарский край" },
  { name: "Челябинск", region: "Челябинская область" },
  { name: "Владивосток", region: "Приморский край" },
  { name: "Хабаровск", region: "Хабаровский край" },
  { name: "Воронеж", region: "Воронежская область" },
];

export function searchCities(query: string, limit = 8): City[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return CITY_DICTIONARY.slice(0, limit);
  return CITY_DICTIONARY.filter((city) =>
    `${city.name} ${city.region}`.toLowerCase().includes(needle),
  ).slice(0, limit);
}

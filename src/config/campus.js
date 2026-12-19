// Dados fixos do mapa do campus (iguais aos do MapaCampus da app Android).

// Centro da câmara ao abrir o mapa.
export const CENTRO_ISEP = { latitude: 41.17827, longitude: -8.60727 };
export const ZOOM_INICIAL = 19;
// Limites do zoom: não se afasta mais do que 16 nem se aproxima mais do que 21.
export const ZOOM_MINIMO = 16;
export const ZOOM_MAXIMO = 21;

// Cantos do retângulo onde a câmara pode andar (não se arrasta para fora do campus).
export const CANTO_SUDOESTE = { latitude: 41.1770955, longitude: -8.6091907 };
export const CANTO_NORDESTE = { latitude: 41.1795948, longitude: -8.6056156 };

// Retângulo grande à volta do Porto: é a parte pintada de branco da máscara.
export const LIMITE_EXTERIOR = [
  { latitude: 41.25, longitude: -8.7 },
  { latitude: 41.25, longitude: -8.5 },
  { latitude: 41.1, longitude: -8.5 },
  { latitude: 41.1, longitude: -8.7 },
];

// Contorno do ISEP: o "buraco" da máscara, por onde se vê o satélite.
export const CONTORNO_ISEP = [
  { latitude: 41.1788413, longitude: -8.6091907 },
  { latitude: 41.1787122, longitude: -8.6091844 },
  { latitude: 41.1781764, longitude: -8.6091645 },
  { latitude: 41.1775921, longitude: -8.6091508 },
  { latitude: 41.1774962, longitude: -8.6091237 },
  { latitude: 41.1774235, longitude: -8.60907 },
  { latitude: 41.1773791, longitude: -8.608952 },
  { latitude: 41.1772868, longitude: -8.6086727 },
  { latitude: 41.177153, longitude: -8.6083029 },
  { latitude: 41.1771157, longitude: -8.6081637 },
  { latitude: 41.1770955, longitude: -8.6080457 },
  { latitude: 41.1771197, longitude: -8.6079492 },
  { latitude: 41.1771682, longitude: -8.6078687 },
  { latitude: 41.1775591, longitude: -8.6074688 },
  { latitude: 41.1778014, longitude: -8.6072181 },
  { latitude: 41.1778975, longitude: -8.6071315 },
  { latitude: 41.1782186, longitude: -8.6067965 },
  { latitude: 41.1782727, longitude: -8.606743 },
  { latitude: 41.1783187, longitude: -8.6066959 },
  { latitude: 41.1787766, longitude: -8.6062276 },
  { latitude: 41.1788154, longitude: -8.6061922 },
  { latitude: 41.1788431, longitude: -8.6061662 },
  { latitude: 41.1788603, longitude: -8.6061505 },
  { latitude: 41.1790416, longitude: -8.6059858 },
  { latitude: 41.1793091, longitude: -8.6057709 },
  { latitude: 41.1795948, longitude: -8.6056156 },
  { latitude: 41.1795477, longitude: -8.607945 },
  { latitude: 41.1795443, longitude: -8.6081136 },
  { latitude: 41.1795441, longitude: -8.608126 },
  { latitude: 41.1795261, longitude: -8.6088933 },
  { latitude: 41.1791749, longitude: -8.6088826 },
  { latitude: 41.1788569, longitude: -8.6087911 },
];

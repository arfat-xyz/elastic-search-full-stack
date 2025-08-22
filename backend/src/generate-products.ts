import { faker } from "@faker-js/faker";

export interface Product {
  id: string;
  name: string;
  description: string;
  shortDescription: string;
  price: number;
  categoryId: string;
  images: string[];
  sponsor: string;
  filters: string[];
  keywords: string[];
  rating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
  popularityScore: number;
}

const digitalCategories = [
  "software",
  "ebooks",
  "online-courses",
  "digital-art",
  "music",
  "games",
  "subscriptions",
];

const digitalFilters = [
  "cloud-based",
  "downloadable",
  "subscription",
  "one-time-purchase",
  "open-source",
  "premium",
  "freemium",
];

const productAdjectives = [
  "intuitive",
  "powerful",
  "engaging",
  "interactive",
  "modern",
  "user-friendly",
  "innovative",
];

// Provided image URLs
const providedImages = [
  "https://m.media-amazon.com/images/I/61PQwdsf8aL._AC_SX522_.jpg",
  "https://m.media-amazon.com/images/I/71wDlOti6YL._SY385_.jpg",
  "https://m.media-amazon.com/images/I/B1HPw+BmlXS._AC_SX425_.png",
  "https://m.media-amazon.com/images/I/61Kys3O446L._SY385_.jpg",
  "https://m.media-amazon.com/images/I/61R6ivLSfrL._AC_SX679_.jpg",
  "https://m.media-amazon.com/images/I/91jNTrkt6cL._SY466_.jpg",
  "https://m.media-amazon.com/images/I/91-PC4IvNCL._SY466_.jpg",
  "https://m.media-amazon.com/images/I/71t8OL2gMvL._SY466_.jpg",
  "https://m.media-amazon.com/images/I/81sA41R62UL._SY466_.jpg",
  "https://m.media-amazon.com/images/I/917l7eT0IQL._SY466_.jpg",
  "https://m.media-amazon.com/images/I/81wbVavnS+L._SY466_.jpg",
  "https://m.media-amazon.com/images/I/71qcyHS5LsL._SX342_.jpg",
  "https://m.media-amazon.com/images/I/81WkG5eyZHL._SY385_.jpg",
  "https://m.media-amazon.com/images/I/61HKsBzLezL._SY466_.jpg",
  `https://m.media-amazon.com/images/I/611UQtdxJ-L.jpg`,
  `https://m.media-amazon.com/images/I/81hDVwzbgeL._SX522_.jpg`,
  `https://m.media-amazon.com/images/I/91PQxz0OzlL._SY500_.jpg`,
  `https://m.media-amazon.com/images/I/61t5nIlIDZL._SX522_.jpg`,

  `https://m.media-amazon.com/images/I/71MBXFdj7vL._SX522_.jpg`,
  `https://m.media-amazon.com/images/I/71SaBL2WvLL._SX522_.jpg`,
  `https://m.media-amazon.com/images/I/7117GR-id+L._SX522_.jpg`,
  `https://m.media-amazon.com/images/I/61sj2Vtq5zL._SX522_.jpg`,
  `https://m.media-amazon.com/images/I/71GNOLZImjL._SX522_.jpg`,
  `https://m.media-amazon.com/images/I/71jm6O74NVL._SX522_.jpg`,
  `https://m.media-amazon.com/images/I/81m-mEYsaIL._SX425_.jpg`,
  `https://m.media-amazon.com/images/I/81ZniEajT4L._SX522_.jpg`,
  `https://m.media-amazon.com/images/I/71mPt4G2PQL._SX522_.jpg`,
  `https://m.media-amazon.com/images/I/711HVGhjHVL._SX522_.jpg`,
  `https://m.media-amazon.com/images/I/71gqhEXrKFL._SX522_.jpg`,
  `https://m.media-amazon.com/images/I/615AlIdi2PL._SX425_.jpg`,
  `https://m.media-amazon.com/images/I/71Q1OSE1TLL._SX522_.jpg`,
  `https://m.media-amazon.com/images/I/71+YyJucetL._SX522_.jpg`,
  `https://m.media-amazon.com/images/I/81XIbvc1YyL._SX522_.jpg`,
  `https://m.media-amazon.com/images/I/81XOq5T0HML._SX522_.jpg`,
  `https://m.media-amazon.com/images/I/61NfFVH-hQL._AC_SX679_.jpg`,
  `https://m.media-amazon.com/images/I/61Sri0PSz8L._AC_SX679_.jpg`,
  `https://m.media-amazon.com/images/I/61Sri0PSz8L._AC_SX679_.jpg`,
  `https://m.media-amazon.com/images/I/61Sri0PSz8L._AC_SX679_.jpg`,
  `https://m.media-amazon.com/images/I/71Xwp2lD3gL._AC_SX679_.jpg`,
  `https://m.media-amazon.com/images/I/71CIty0eRKL._AC_SX679_.jpg`,
  `https://m.media-amazon.com/images/I/71r7eJcATeL._AC_SX679_.jpg`,
  `https://m.media-amazon.com/images/I/51xJR6gHF1L._AC_.jpg`,
  `https://m.media-amazon.com/images/I/81fWkvLsj+L._SX522_.jpg`,
  `https://m.media-amazon.com/images/I/51XiONH1odL.jpg`,
  `https://m.media-amazon.com/images/I/81iJV77IRrL._AC_SX569_.jpg`,
  "https://m.media-amazon.com/images/I/61WJxs6hX8L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81RVOixdJCL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61Cuf5qpE1L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81qDh1Oi6tL._AC_UY218_.png",
  "https://m.media-amazon.com/images/I/81NjncIDbCL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/51R9d-04q6L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71puswrN7DL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81P5-gAe7uL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81htlTqEckL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81oHdDdbggL._AC_UY218_.png",
  "https://m.media-amazon.com/images/I/71m9uwnNbCL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81eUUHnGyyL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71bvVd50HvL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81MACEI0pzL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71EyQaVZq0L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81aRnF+jSiL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61Il8IwjeEL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/71czwQdPsJL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/81MgQMmZz2L._AC_UL320_.png",
  "https://m.media-amazon.com/images/I/611UQtdxJ-L._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/61Cuf5qpE1L._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/61butzjuVkL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/71+ZWsK2ilS._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/710iV39Cs3L._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/71q0s1m0m0L._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/61e6sU9SIzL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/81App3wviiL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/71jCRExInFL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/91EgHVGo43L._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/81+Tgg9pB-L._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/91egGvTN7zL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/71w79DdTz2L._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/91Eag3e-J2L._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/91joycuCC+L._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/91o41Z-0rWL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/81XbbFL36PL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/81p+2bMyZqL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/71G9i79z0qL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/81YZA5Y+ckL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/91Y4xD7QGNL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/91RgxSsbVnL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/61Q7witp0xL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/81AEYDQ2JDL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/71QzIqnRI3L._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/71JDOWUjztL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/61qqNMUX6qL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/51f3qSO57gL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/81KpuxtO+aL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/81PKmenk8OL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/61R9-TEQClL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/91kHcJxUUOL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/71rvxEwuhkL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/818L9TD8OoL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/91BTF33lmSL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/81ZbKIAivOL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/81cHg1LDM-L._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/81OUATLVr4L._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/81h+huSEUuL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/61N0jMkkMiL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/71JgDYhxInL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/81F5Gztwm-L._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/819ytaG4b4L._AC_UL320_.png",
  "https://m.media-amazon.com/images/I/810vM1xZjwL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/913w+MaaxlL._AC_UL320_.jpg",
  "https://m.media-amazon.com/images/I/61gmF2JT1bL._AC_UL640_QL65_.jpg",
  "https://m.media-amazon.com/images/I/61gmF2JT1bL._AC_UL640_QL65_.jpg",
  "https://m.media-amazon.com/images/I/81P5-gAe7uL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81hDVwzbgeL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/91PQxz0OzlL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/615AlIdi2PL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61NfFVH-hQL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71dcuZ+flqL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/7117GR-id+L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61HJhpGJnRL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/51xJR6gHF1L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81iJV77IRrL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71xysrReAEL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81fWkvLsj+L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/91CVpBwQYfL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81m-mEYsaIL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71aTFZ0g9AL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71j4FdRwcbL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/611TWGHXWyL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81tPugTzmkL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71HlpNUVpQL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61bskfcRL1L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/7117GR-id+L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/813sJmdG+7S._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81iJV77IRrL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71E8FKuxqzL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61emhw8-KTL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/719WsyrgwvL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61IwZwlTopL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/919GeEqtGJL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71nLVH4a5JL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61dmqsB1q+L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/91T0XQv8gEL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71otyq1xFNL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81bjJShlpgL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/712wgKPpAJL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71N9P8d8LVL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81LGcqatVXL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81dShkvgP0L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/51G+PW49HpL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/817SXNBlNdL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81t5iIkpXxL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/91be8JsR+IL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/A1RBwmue0WL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71O1hfiHtZL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71+Wr4aFm8L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/91T0XQv8gEL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/51xJR6gHF1L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81i8fJUkZyL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71ONx82VzdL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81ftXVii+fL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61CGHv6kmWL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/11++B3A2NEL._SS200_.png",
  "https://m.media-amazon.com/images/I/71OqyGv51IL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81LGcqatVXL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71uXsdyaeXL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/916xC0qTKsL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81w5n-SZNdS._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/51xJR6gHF1L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61WiTUtuhbL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/614yrnP9XEL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81K105u7b-L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/716yS6VlgLL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81jAnfTT45L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61Yf67uikZL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71wwYRZIrDL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71hbvoM0YXL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61bskfcRL1L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71otyq1xFNL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81XB0E2E6zL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71pJtTVKsAL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/6199I+Z7KdL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/91u0begKNAL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/814HuyQAUNL._AC_UL640_QL65_.jpg",
  "https://m.media-amazon.com/images/I/814HuyQAUNL._AC_UL640_QL65_.jpg",
  "https://m.media-amazon.com/images/I/71pFeJFdJQL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81LGcqatVXL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71lxym-jrWL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81VEExYrJ-L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81m-mEYsaIL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71hbvoM0YXL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71qFZ0TFxCL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81ZhZs2z9QL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81jAnfTT45L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/919NbwGnOyL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61ZhyCi7nKL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71wwYRZIrDL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81HleiOZ2KL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/91CVpBwQYfL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71j4FdRwcbL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/51XiONH1odL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/919NbwGnOyL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81XSR5V0mWS._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/713ZjG4wWDL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71qKH+vJ+IL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81a7j-yI4fL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81aQxHbx9IL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/91TpyU7Vh-L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61dmqsB1q+L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81XB0E2E6zL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81mZ2STFuNL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/919GeEqtGJL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71qFZ0TFxCL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71ccZpRG0DL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/91LjyPDhyCL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61DMFlR0fxL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/111mHoVK0kL._SS200_.png",
  "https://m.media-amazon.com/images/I/71KUbYllt-L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/814HuyQAUNL._AC_UL640_QL65_.jpg",
  "https://m.media-amazon.com/images/I/814HuyQAUNL._AC_UL640_QL65_.jpg",
  "https://m.media-amazon.com/images/I/91BTcU0Kr-L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81Ss+ydRo5L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61WijJxynUL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81C5MNbDjKL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/717NCwqQX2L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81XSR5V0mWS._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71x-EpM6ziL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81enWq5wpSL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61CQ5T9imjL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71eW9NXI8FL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71kVWZfiVxL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81aQxHbx9IL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81JAycHt-BL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71uoG-y-bEL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81GiL0YQSvL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71TOZtYqAVL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61V8qBg2DJL._AC_UL640_QL65_.jpg",
  "https://m.media-amazon.com/images/I/61V8qBg2DJL._AC_UL640_QL65_.jpg",
  "https://m.media-amazon.com/images/I/71DeIqa9vLL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/717w56t6qAL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/91do2JMR+QL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71+Wr4aFm8L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81wkEMiDxZL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/A1RBwmue0WL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/91IOHUvDAgL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61oGokyedML._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71qKH+vJ+IL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/514SYqO97wL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81uBADH-dDL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81ky26ZELuL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71ZpqzTlZrL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71tSb7u1q9L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/51NWV0+mjZL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/91W65lRRcSL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/51NWV0+mjZL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/91IOHUvDAgL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71ZpqzTlZrL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/51ccz1eRuIL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81ky26ZELuL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71tSb7u1q9L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71T+cWTYOHL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/91W65lRRcSL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81GJzEUEtJL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71NPwYSZ1mL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71yQLkh4wIL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/91X17X5SaxL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71noSdO0XjL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61QEprTOv3L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81BIoOR+f3L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81IALVVUMIL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/814HuyQAUNL._AC_UL640_QL65_.jpg",
  "https://m.media-amazon.com/images/I/814HuyQAUNL._AC_UL640_QL65_.jpg",
  "https://m.media-amazon.com/images/I/51KfSYeHtfL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81ky26ZELuL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71tSb7u1q9L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/91W65lRRcSL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71zZ-IRETfL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71yQLkh4wIL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81bryELy1lL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81GJzEUEtJL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/91X17X5SaxL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/61QEprTOv3L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81IALVVUMIL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81HrtXGbLNL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/81BIoOR+f3L._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/41YQ6-A5YIL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71FkbQzfOYL._AC_UY218_.jpg",
  "https://m.media-amazon.com/images/I/71Q4GrqOGhL._AC_UY218_.jpg",
];

// Custom function to generate realistic short descriptions
function generateShortDescription(
  categoryId: string,
  filters: string[]
): string {
  const adjective = faker.helpers.arrayElement(productAdjectives);
  const filter = faker.helpers.arrayElement(filters);
  const categoryName = categoryId.replace("-", " ");
  let description = `${adjective} ${categoryName} with ${filter} features`;
  const words = description.split(" ");
  const wordCount = faker.number.int({ min: 5, max: 10 });
  return words.slice(0, wordCount).join(" ");
}

function generateProducts(count: number): Product[] {
  return Array.from({ length: count }, () => {
    const categoryId = faker.helpers.arrayElement(digitalCategories);
    const numberOfImages = Math.max(2, Math.floor(Math.random() * 10));
    const createdDate = faker.date.past({ years: 2 });
    const updatedDate = faker.date.between({
      from: createdDate,
      to: new Date(),
    });
    const reviewCount = faker.number.int({ min: 0, max: 1000 });
    const rating = faker.number.int({ min: 0, max: 100 });
    const totalProductSell = faker.number.int({ min: 0, max: 10000 });
    const sellerFeedback = faker.number.int({ min: 0, max: 5000 });
    const productPositiveFeedback = reviewCount * (rating / 100);

    // Compute popularityScore
    const weight =
      0.5 * (1 + Math.log10(productPositiveFeedback + 1)) +
      0.3 * (1 + Math.log10(totalProductSell + 1)) +
      0.2 * (1 + Math.log10(sellerFeedback + 1));
    const popularityScore = Math.min(100, 10 * Math.log10(weight + 1) * 2);

    // Generate filters first to use in shortDescription
    const filters = faker.helpers.arrayElements(digitalFilters, {
      min: 1,
      max: 3,
    });

    // Generate keywords based on name, category, and filters
    const productName = faker.commerce.productName();
    const keywords = [
      ...productName.toLowerCase().split(" "),
      categoryId,
      ...filters,
    ];

    // Generate sponsor date (from 7 days ago to 365 days in the future)
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7); // 7 days ago
    const nextYear = new Date();
    nextYear.setDate(nextYear.getDate() + 365); // 365 days from now

    // Assign images from the provided list
    const images = faker.helpers.arrayElements(providedImages, {
      min: 2,
      max: Math.min(numberOfImages, providedImages.length),
    });

    return {
      id: faker.string.uuid(),
      name: productName,
      description: faker.commerce.productDescription(),
      shortDescription: generateShortDescription(categoryId, filters),
      price: parseFloat(faker.commerce.price({ min: 0.01, max: 500 })),
      categoryId,
      images,
      sponsor: faker.date
        .between({ from: lastWeek, to: nextYear })
        .toISOString(),
      filters,
      keywords,
      rating,
      reviewCount,
      createdAt: createdDate.toISOString(),
      updatedAt: updatedDate.toISOString(),
      popularityScore,
    };
  });
}

export default generateProducts;

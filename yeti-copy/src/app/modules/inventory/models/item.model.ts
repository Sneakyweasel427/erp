import { BaseModel } from 'src/app/core/models/base.model';

export class ItemModel extends BaseModel {
  _id: string;
  desc: string;
  descspec: string;
  settings: ItemSettings;
  class: {
    category: number | string;
    collection: number[]
  };
  cookbookid: string;
  vendors: ItemVendor[];
  defaultprice: number;
  tags: string[];
  defaultvendor: string;
  upc: string;
  type: string;
  audttime: number;
  createdon: number;
  audtuser: string;
  defaultcost: number;
  purchasing: ItemPurchasing;
  price: ItemPrice[];
  inventory: {
    location: string;
    qtyoh: number;
    qtyso: number;
    qtypo: number;
    qtypk: number;
    bucket: {
      qtyoh: number;
      cost: number;
    }[]
  }[];
  qtyavailable: number;
  qtyonpo: number;
  assets: {
    images: {
      main: string;
      details: ItemAssetsImage[];
      lifestyle: ItemAssetsImage[];
    }
  };
  ecomm: {
    ecommid: [];
    pricing: {
      msrp: number;
      map: number;
    }
  };
  royalties: ItemRoyalties;
  sale: {
    datestart: number;
    dateend: number;
    type: number;
    discount: number;
  }[];
  kitting: {
    itemno: string;
    qty: number;
  }[];
  stats: {
    firstpurch: number;
    lastpurch: number;
    firstord: number;
    lastord: number
  };
  status: string;
  fullname: string;
  attributes: {
    description: ItemDescription;
    settings: {
      best: boolean;
      eco: boolean;
      new: boolean
      outdoor: boolean
    };
  };
  keywords: string[];
  attributesList: {
    _id: string;
    name: string;
    editable: boolean;
    description: string;
    attributes: {
      label: string;
      value: string | boolean | number;
      format: {
        type: string;
        decimals: number
      }
    }[]
  }[];
  forceStatus: string;
  countryoforigin: string;
  constraints: Constraint[];
  propagate: boolean;
}

export interface ItemAssetsImage {
  url: string;
  view: boolean;
  share: boolean;
  print: boolean;
}

export interface ItemRoyalties {
  commission: number;
  vendors: ItemVendorSplit[];
}

export interface ItemPurchasing {
  interval: number;
  slevel: number;
  usereordermodel: boolean;
}

export interface ItemVendorSplit {
  vendorid: string;
  percentage: number;
}

export interface ItemPrice {
  factor: number;
  price: number;
  pricelist: string;
  uom: string;
}

export interface ItemVendor {
  avgcost: number;
  cost: number;
  country: string;
  factor: number;
  leadtime: number;
  moq: number;
  mrcost: number;
  uom: string;
  venditemno: string;
  vendorid: string;
  vendorname: string;
}

export interface ItemSettings {
  allowbo: boolean;
  askmgmt: boolean;
  exclusive: boolean;
  ook: boolean;
  sellable: boolean;
  stocking: boolean;
  website: boolean;
  complete: boolean;
}

export interface ItemDescription {
  addmat: string[];
  care: string;
  color: string[];
  finish: string[];
  keywords: string[];
  material: string[];
  notes: string;
  packh: number;
  packl: number;
  packw: number;
  packwght: number;
  sizeh: number;
  sizel: number;
  sizew: number;
  story: string;
  weight: number;
}

export interface Constraint {
  classCategory: string;
  query: string;
}

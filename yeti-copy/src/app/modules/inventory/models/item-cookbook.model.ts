import { BaseModel } from 'src/app/core/models/base.model';
import { ItemModel } from './item.model';

export class ItemCookbookModel extends BaseModel {
  _id: string;
  name: string;
  description: string;
  ignoreConstraints?: boolean;
  components: ItemCookbookComponent[];
}

export interface ItemCookbookComponent {
    type: string;
    required: boolean;
    title: string;
    desc: string;
    constraints: string;
    // the following are available only on build response
    _id?: string;
    fullname?: string;
    valid?: boolean;
    error?: boolean;
    disabled?: boolean;
}

export class ItemCookbookBuildResponse extends BaseModel {
    cookbook: ItemCookbookModel;
    item: ItemModel;
    images: string[];
}

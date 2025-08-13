import { BaseModel } from './base.model';

export class LogModel extends BaseModel {
  _id: string;
  _parent: string;
  documentId: string;
  collection: string;
  isFirst: boolean;
  action: string;
  added: [Added[]];
  createdAt: number;
  createdBy: {
    id: string;
    name: string;
  };
  modified: [Modified[]];
  removed: [Removed[]];
  id: string;
}

interface Added {
  label: string;
  currValue: string;
}

interface Modified {
  label: string;
  prevValue: number;
  currValue: string;
}

interface Removed {
  label: string;
  prevValue: string;
}

import { BaseModel } from 'src/app/core/models/base.model';

export class ApplicationModel extends BaseModel {

  _id: string;
  downloadURL: string;
  name: string;
  status: string;
  statusMessage: string;
  version: ApplicationVersion;
}

export interface ApplicationVersion {
  current: string;
  minimum: string;
}

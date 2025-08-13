import { BaseModel } from '../../../core/models/base.model';

export class ProjectSettingsModel extends BaseModel {
  participanttype: string[];
  projecttype: ProjectType[];
  usage: string[];
  usagetype: string[];
}

export interface ProjectType {
  type: string;
  description: string;
}

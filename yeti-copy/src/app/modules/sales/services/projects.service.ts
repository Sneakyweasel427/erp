import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Cacheable } from 'ts-cacheable';

import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { ProjectModel } from '../models';
import { ApiService } from '../../../core/services';
import { ProjectSettingsModel } from '../models/project-settings.model';

@Injectable({
  providedIn: 'root'
})
export class ProjectsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<ProjectModel> {
    return new CollectionHandler(this.api, 'projects', ProjectModel);
  }

  create(project: ProjectModel) {
    return this.api.post('projects', project.extract()).pipe(
      map((value) => new ProjectModel().hydrate(value.data))
    );
  }

  getProject(id: string, options: { lock?: string } = {}) {
    return this.api.get(`projects/${id}`, {params: options}).pipe(
      map((value) => new ProjectModel().hydrate(value.data))
    );
  }

  update(project: ProjectModel): Observable<ProjectModel> {
    return this.api.put(`projects/${project._id}`, project.extract()).pipe(
      map(value => new ProjectModel().hydrate(value.data))
    );
  }

  @Cacheable()
  getProjectSettings(): Observable<ProjectSettingsModel> {
    return this.api.get('settings/projects').pipe(
      map((value) => new ProjectSettingsModel().hydrate(value.data))
    );
  }

  // TODO: refactor this function. This should filter projects based on customer id not search
  getProjectsByParticipant(participant): Observable<ProjectModel[]> {
    return this.api.get(`projects?page=1&page_size=999&s=${participant}`).pipe(
      map((value) => value.data.map(project => new ProjectModel().hydrate(project)))
    );
  }
}

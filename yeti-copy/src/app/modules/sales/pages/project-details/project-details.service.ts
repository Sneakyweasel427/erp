import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { ProjectModel } from '../../models';

@Injectable({
    providedIn: 'root'
})
export class ProjectDetailsService {

    projectDetails: BehaviorSubject<ProjectModel | null> = new BehaviorSubject(null);

    constructor() { }

}



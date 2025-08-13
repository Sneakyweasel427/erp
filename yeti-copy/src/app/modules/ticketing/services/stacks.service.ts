import { Injectable } from '@angular/core';
import { Cacheable } from 'ts-cacheable';
import { map } from 'rxjs/operators';
import isEmpty from 'ramda/src/isEmpty';

import { ApiService } from 'src/app/core/services/api.service';
import { StackModel } from '../models/stack.model';

@Injectable({
  providedIn: 'root'
})
export class StacksService {

    constructor(private api: ApiService) { }

    private createModel(data) {
        if (isEmpty(data)) { return null; }

        return new StackModel().hydrate(data);
    }

    @Cacheable()
    findStacks() {
        return this.api.get(`ticket-stacks`).pipe(
            map(response => response.data.map(this.createModel))
        );
    }

    @Cacheable()
    getStack(id: string, options: { lock?: string } = {}) {
        return this.api.get(`ticket-stacks/${id}`, { params: options }).pipe(
            map(response => this.createModel(response.data))
        );
    }
}

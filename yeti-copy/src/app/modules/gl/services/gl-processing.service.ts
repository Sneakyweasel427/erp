import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Cacheable } from 'ts-cacheable';

import { ApiService } from '../../../core/services';
import { GlProcessingModel } from '../models/gl-processing.model';
import { CollectionHandler } from '../../../core/models/collection-handler.model';

@Injectable({
  providedIn: 'root'
})
export class GlProcessingService {
  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<GlProcessingModel> {
    return new CollectionHandler(this.api, 'glprocessing', GlProcessingModel);
  }

  @Cacheable()
  getGlProcessing(filter): Observable<GlProcessingModel[]> {
    return this.api.get(`glprocessing?page_size=999&f=source eq ${filter}`).pipe(
      map((value) => value.data.map(glProcessing => new GlProcessingModel().hydrate(glProcessing)))
    );
  }
}

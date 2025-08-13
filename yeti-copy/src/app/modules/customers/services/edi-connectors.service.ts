import { Injectable } from '@angular/core';
import { Cacheable } from 'ts-cacheable';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

import { ApiService } from 'src/app/core/services/api.service';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { EdiConnectorModel } from '../models';

@Injectable({
  providedIn: 'root'
})
export class EDIConnectorsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<EdiConnectorModel> {
    return new CollectionHandler(this.api, 'edi-connectors', EdiConnectorModel);
  }

  @Cacheable()
  getEDIConnectors(): Observable<EdiConnectorModel[]> {
    return this.api.get('edi-connectors/get?page_size=999&f=status eq 1').pipe(
      map((value) => value.data.map(ediConnector => new EdiConnectorModel().hydrate(ediConnector)))
    );
  }
}

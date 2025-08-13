import { Injectable } from '@angular/core';

import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { MiscChargeModel } from '../../sales/models';
import { ApiService } from '../../../core/services';

@Injectable({
  providedIn: 'root'
})
export class MiscChargesService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<MiscChargeModel> {
    return new CollectionHandler(this.api, 'misc-charges', MiscChargeModel);
  }
}

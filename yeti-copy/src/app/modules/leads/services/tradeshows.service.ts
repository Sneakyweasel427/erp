import { Injectable} from '@angular/core';
import { map } from 'rxjs/operators';

import { ApiService } from '../../../core/services';

@Injectable({
  providedIn: 'root'
})
export class TradeshowsService {

  constructor(private api: ApiService) { }

  getTradeshows(filter?: string, search?: string) {
    return this.api.get(`tradeshows`, {params: {f: filter, s: search}}).pipe(map(value => value.data));
  }
}

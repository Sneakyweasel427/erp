import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Cacheable } from 'ts-cacheable';

import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { ExemptionCertificateModel } from '../models/exemption-certificate.model';
import { ApiService } from '../../../core/services';
import { SettingsModel } from '../models/settings.model';

@Injectable({
  providedIn: 'root'
})
export class ExemptionCertificatesService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<ExemptionCertificateModel> {
    return new CollectionHandler(this.api, 'exemptions', ExemptionCertificateModel);
  }

  getExemption(id: string, options: { lock?: string } = {}) {
    return this.api.get(`exemptions/${id}`, {params: options}).pipe(
      map((value) => new ExemptionCertificateModel().hydrate(value.data))
    );
  }

  create(exemption: ExemptionCertificateModel) {
    return this.api.post('exemptions', exemption.extract()).pipe(
      map((value) => new ExemptionCertificateModel().hydrate(value.data))
    );
  }

  update(exemption: ExemptionCertificateModel): Observable<ExemptionCertificateModel> {
    return this.api.put(`exemptions/${exemption._id}`, exemption.extract()).pipe(
      map(value => new ExemptionCertificateModel().hydrate(value.data))
    );
  }

  delete(exemption: ExemptionCertificateModel): Observable<void> {
    return this.api.delete(`exemptions/${exemption._id}`);
  }

  validate(id: string, reason: {reasoncode: string, reasondesc: string}): Observable<ExemptionCertificateModel> {
    return this.api.put(`exemptions/${id}/validate`, reason).pipe(
      map(value => new ExemptionCertificateModel().hydrate(value.data))
    );
  }

  invalidate(id: string, reason: {reasoncode: string, reasondesc: string}): Observable<ExemptionCertificateModel> {
    return this.api.put(`exemptions/${id}/invalidate`, reason).pipe(
      map(value => new ExemptionCertificateModel().hydrate(value.data))
    );
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('exemptions/stats', { params: { f: filter, s: search } }).pipe(map(value => value.data));
  }

  @Cacheable()
  getExemptionSettings(): Observable<any> {
    return this.api.get('settings/exemptions').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('exemptions/stats').pipe(map(value => value.data));
  }
}

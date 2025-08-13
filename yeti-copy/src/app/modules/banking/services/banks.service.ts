import { Injectable } from '@angular/core';
import {ApiService} from '../../../core/services';
import {Cacheable} from 'ts-cacheable';
import {Observable} from 'rxjs';
import {map} from 'rxjs/operators';
import {BankModel} from '../models/bank.model';

@Injectable({
  providedIn: 'root'
})
export class BanksService {

  constructor(private api: ApiService) { }

  @Cacheable()
  getBanks(): Observable<BankModel[]> {
    return this.api.get('banks?page_size=999').pipe(
      map((value) => value.data.map(bank => new BankModel().hydrate(bank)))
    );
  }
}

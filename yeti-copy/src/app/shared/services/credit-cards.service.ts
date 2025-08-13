import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';

import { CreditCardModel } from '../models';
import { ApiService } from '../../core/services';

@Injectable({
  providedIn: 'root'
})
export class CreditCardsService {

  constructor(private api: ApiService) { }

  addNewCreditCard(creditCard: CreditCardModel) {
    return this.api.post('credit-cards', creditCard).pipe(
      map(value => value.data)
    );
  }

}

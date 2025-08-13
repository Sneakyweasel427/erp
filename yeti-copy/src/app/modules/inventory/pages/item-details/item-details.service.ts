import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { ItemModel } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class ItemDetailsService {

  itemDetails: BehaviorSubject<ItemModel | null> = new BehaviorSubject(null);

  constructor() { }
}
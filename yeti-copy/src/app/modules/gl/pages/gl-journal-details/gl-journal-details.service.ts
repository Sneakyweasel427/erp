import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { GlJournalEntryModel } from '../../models/gl-journal-entry.model';

@Injectable({
  providedIn: 'root'
})
export class GlJournalDetailsService {

  entryDetails: BehaviorSubject<GlJournalEntryModel | null> = new BehaviorSubject(null);
  constructor() { }
}

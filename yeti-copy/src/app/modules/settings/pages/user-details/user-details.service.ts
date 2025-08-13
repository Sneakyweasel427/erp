import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { UserModel } from '../../models/user.model';

@Injectable({
    providedIn: 'root'
})
export class UserDetailsService {

    userDetails: BehaviorSubject<UserModel | null> = new BehaviorSubject(null);

    constructor() { }

}

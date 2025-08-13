import { Component, Input, OnInit } from '@angular/core';
import { CategoriesModel } from '../../models';

@Component({
  selector: 'app-component-constraint-form',
  templateUrl: './component-constraint-form.component.html',
  styleUrls: ['./component-constraint-form.component.scss']
})
export class ComponentConstraintFormComponent implements OnInit {

  @Input() formGroup: FormGroup;
  @Input() categories: CategoriesModel[];
  constructor() { }

  ngOnInit(): void {
  }

}

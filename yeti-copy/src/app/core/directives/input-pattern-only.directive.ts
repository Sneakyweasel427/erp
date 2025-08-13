import { Directive, Input, HostListener } from '@angular/core';

@Directive({
  selector: '[appInputPatternOnly]'
})
export class InputPatternOnlyDirective {
  @Input() appInputPatternOnly: string;

  constructor() { }

  @HostListener('keypress', ['$event']) keyPress(e: KeyboardEvent) {
    const regExp = new RegExp(this.appInputPatternOnly);

    if (!regExp.test(e.key)) {
      e.preventDefault();
    } else {
      return;
    }
  }
}

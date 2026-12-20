import { Component } from '@angular/core';
import { SHARED_IMPORTS } from '../../../shared/constants/shared-imports';
import { SHARED_CONSTANTS } from '../../../shared/constants/shared-contants';

@Component({
  imports: [...SHARED_IMPORTS],
  selector: 'app-footer',
  styleUrl: './footer.css',
  templateUrl: './footer.html',
})
export class Footer {
  companyName: string = SHARED_CONSTANTS.companyDetails.Payasambakkam.name;
}
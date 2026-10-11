import { Component, inject } from '@angular/core';
import { SHARED_IMPORTS } from '../../../shared/constants/shared-imports';
import { SHARED_CONSTANTS } from '../../../shared/constants/shared-contants';
import { CompanyDetailsService } from '../services/company-details-service';
import { forkJoin } from 'rxjs';

@Component({
  imports: [...SHARED_IMPORTS],
  selector: 'app-footer',
  styleUrl: './footer.css',
  templateUrl: './footer.html',
})
export class Footer {
  companyName: string = SHARED_CONSTANTS.companyDetails.Payasambakkam.name;

  // private service = inject(CompanyDetailsService);
  // ngOnInit() {
  //   forkJoin({
  //     companyDetails: this.service.getCompanyDetails(),
  //   }).subscribe({
  //     next: (res: any) => {
  //       this.companyName = res?.companyDetails?.name;
  //     },
  //     error: (err) => {
  //       console.error('Error fetching company details:', err);
  //     },
  //   });
  // }
}
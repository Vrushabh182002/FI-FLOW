import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { catchError, map } from "rxjs";
import { environment } from "../../environments/environment.development";

@Injectable({
    providedIn: 'root'
})

export class CommonService {
    private http = inject(HttpClient);
    private prefix = environment.backendUrl;

    getAllRoles(id?: string | number) {
        return this.http.get(`${this.prefix}/cmn-lookups/${id}`).pipe(
            map((res: any) => res?.data),
            catchError((error) => {
                throw error;
            }),
        );
    }
}
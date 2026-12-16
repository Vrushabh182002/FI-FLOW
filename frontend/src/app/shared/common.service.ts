import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { catchError, map, Observable } from "rxjs";
import { environment } from "../../environments/environment.development";
import { ImageKitAuthResponse } from "./common.model";

@Injectable({
    providedIn: 'root'
})

export class CommonService {
    private http = inject(HttpClient);
    private prefix = environment.backendUrl;
    private imageKitUrl = environment.imageKitUrl;

    getDropdown(id?: string | number) {
        return this.http.get(`${this.prefix}/cmn-lookups/${id}`).pipe(
            map((res: any) => res?.data),
            catchError((error) => {
                throw error;
            }),
        );
    }

    getAuthentication(): Observable<ImageKitAuthResponse> {
        return this.http.get<ImageKitAuthResponse>(`${this.prefix}${this.imageKitUrl}/auth`);
    }

    getColumnsByTableId(id: string | number): Observable<any> {
        return this.http.get(`${this.prefix}/cmn-table-column-configs/${id}`).pipe(
            map((res: any) => res?.data),
            catchError((error) => {
                throw error;
            }),
        );
    }
}
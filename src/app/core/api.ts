import { Injectable, inject } from "@angular/core";
import {
  HttpClient,
  HttpErrorResponse,
  HttpParams,
} from "@angular/common/http";
import {
  Observable,
  EMPTY,
  catchError,
  expand,
  map,
  reduce,
  throwError,
} from "rxjs";
import { CrmRow } from "./domain";
interface Page {
  content: CrmRow[];
  totalPages: number;
  last?: boolean;
}
declare global {
  interface Window {
    __CRM_CONFIG__?: { apiUrl?: string };
  }
}
@Injectable({ providedIn: "root" })
export class CrmApi {
  private readonly http = inject(HttpClient);
  private readonly base = (window.__CRM_CONFIG__?.apiUrl || "").replace(
    /\/+$/,
    "",
  );
  private request<T>(path: string, params = new HttpParams()): Observable<T> {
    if (!this.base)
      return throwError(
        () => new Error("No se configuró CRM_API_URL (o VITE_API_URL)."),
      );
    return this.http
      .get<T>(`${this.base}${path}`, { params })
      .pipe(
        catchError((e: HttpErrorResponse) =>
          throwError(
            () =>
              new Error(
                e.error?.mensaje ||
                  e.error?.message ||
                  (e.status
                    ? `Error ${e.status} al consultar el servidor.`
                    : "No fue posible conectar con el servidor."),
              ),
          ),
        ),
      );
  }
  activities(): Observable<CrmRow[]> {
    return this.request<CrmRow[]>("/api/actividades").pipe(
      map((rows) => {
        if (!Array.isArray(rows))
          throw new Error(
            "El servidor devolvió un formato de actividades no válido.",
          );
        return rows;
      }),
    );
  }
  quotes(from: string, to: string): Observable<CrmRow[]> {
    const page = (index: number) => {
      let params = new HttpParams().set("page", index).set("size", 200);
      if (from) params = params.set("desde", from);
      if (to) params = params.set("hasta", to);
      return this.request<Page>("/api/cotizaciones", params).pipe(
        map((result) => {
          if (!result || !Array.isArray(result.content))
            throw new Error(
              "El servidor devolvió un formato de cotizaciones no válido.",
            );
          return { ...result, index };
        }),
      );
    };
    return page(0).pipe(
      expand(
        (result) =>
          result.last === true ||
          result.index + 1 >= (Number(result.totalPages) || 0)
            ? EMPTY
            : page(result.index + 1),
        1,
      ),
      reduce((rows, result) => [...rows, ...result.content], [] as CrmRow[]),
    );
  }
}

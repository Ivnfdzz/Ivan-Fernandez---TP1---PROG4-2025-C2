import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, Subscription } from 'rxjs';

@Injectable({
providedIn: 'root',
})
export class GitHubService {
    http = inject(HttpClient);
    apiUrl = 'https://api.github.com/users/';
    user = 'ivnfdzz';

    misDatos = signal<any>(null);
    cargando = signal<boolean>(false);

    traerMisDatos() {
        this.cargando.set(true);

        const peticion: Observable<any> = this.http.get<any>(this.apiUrl + this.user);

        const suscripcion: Subscription = peticion.subscribe({
            next: (respuesta) => {
                this.misDatos.set(respuesta);
                this.cargando.set(false);
                suscripcion.unsubscribe();
            },
            error: (error) => {
                console.error('Error al obtener datos:', error);
                this.cargando.set(false);
                suscripcion.unsubscribe();
            }
        });
    }
}
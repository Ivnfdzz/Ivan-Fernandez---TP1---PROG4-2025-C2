import { Injectable } from "@angular/core";
import Swal, {SweetAlertIcon, SweetAlertPosition} from "sweetalert2";

@Injectable({
    providedIn: 'root'
})
export class AlertService {
    async showAlert(options:{
        title: string,
        text?: string,
        icon?: SweetAlertIcon,
        html?: string
        confirmButtonColor?: string,
        confirmButtonText?: string,
        showCancelButton?: boolean,
        cancelButtonText?: string
    }){
        return await Swal.fire({
            title: options.title,
            text: options.text,
            icon: options.icon,
            html: options.html,
            confirmButtonColor: options.confirmButtonColor ?? '#6C5CE7',
            confirmButtonText: options.confirmButtonText ?? 'Aceptar',
            showCancelButton: options.showCancelButton ?? false,
            cancelButtonText: options.cancelButtonText ?? 'Cancelar'
        });
    }

    async showToast(options:{
        text?: string,
        icon?: SweetAlertIcon,
        position?: SweetAlertPosition,
        timer?: number
    }){
        return Swal.fire({
            toast: true,
            position: options.position ?? 'top-end',
            icon: options.icon,
            text: options.text,
            timer: options.timer ?? 2500,
            timerProgressBar: true,
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            showConfirmButton: false,
            showCancelButton: false,
        })
    }
}
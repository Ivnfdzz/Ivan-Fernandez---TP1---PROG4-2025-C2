import { Injectable } from "@angular/core";
import Swal, {SweetAlertIcon} from "sweetalert2";

@Injectable({
    providedIn: 'root'
})
export class AlertService {
    async show(options:{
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


}
import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ModalMensaje } from '../modal-mensaje/modal-mensaje';
import { BibliotecaApiService, RegistroSimple } from '../../services/biblioteca-api.service';

@Component({selector:'app-gestion-configuracion',standalone:true,imports:[FormsModule,ModalMensaje],
 templateUrl:'./gestion-configuracion.html',styleUrl:'./gestion-configuracion.css'})
export class GestionConfiguracion implements OnInit, OnChanges {
  @Input() tipo:'roles'|'menus'='roles';
  registros:RegistroSimple[]=[]; filtro=''; filtroAplicado=''; estado='A';
  paginaActual=1; mensaje='';error=false;modal=false; nombre='';editando:RegistroSimple|null=null;
  confirmacion: string|null=null;
  private accionPendiente:(()=>void)|null=null;
  pedirConfirmacion(m:string,accion:()=>void):void{this.confirmacion=m;this.accionPendiente=accion;}
  aceptarConfirmacion():void{const f=this.accionPendiente;this.confirmacion=null;this.accionPendiente=null;f?.();}
  cancelarConfirmacion():void{this.confirmacion=null;this.accionPendiente=null;}
  constructor(private readonly api:BibliotecaApiService){}
  ngOnInit():void{this.cargar();}
  ngOnChanges():void{this.cargar();}
  cargar():void{
    this.api.gestion(this.tipo).subscribe({next:r=>{this.registros=r;this.paginaActual=1;},error:e=>this.avisar(e.error?.mensaje??'No se pudieron cargar los datos',true)});
  }
  get idCampo(): 'codr'|'codm'{return this.tipo==='roles'?'codr':'codm';}
  get etiqueta():string{return this.tipo==='roles'?'Rol':'Menú';}
  id(r:RegistroSimple):number{return r[this.idCampo]??0;}
  get filtradas():RegistroSimple[]{return this.registros.filter(r=>(this.estado==='T'||(this.estado==='A'?r.estado===1:r.estado===0))&&
    (!this.filtroAplicado||r.nombre.toLowerCase().includes(this.filtroAplicado)));}
  get porPagina():number{return this.tipo==='roles'?15:10;}
  get totalPaginas():number{return Math.max(1,Math.ceil(this.filtradas.length/this.porPagina));}
  get pagina():RegistroSimple[]{return this.filtradas.slice((this.paginaActual-1)*this.porPagina,this.paginaActual*this.porPagina);}
  get paginasVisibles():number[]{return Array.from({length:Math.min(5,this.totalPaginas)},(_,i)=>i+Math.max(1,Math.min(this.paginaActual-2,this.totalPaginas-4)));}
  irPagina(n:number):void{if(n>=1&&n<=this.totalPaginas)this.paginaActual=n;}
  aplicar():void{this.filtroAplicado=this.filtro.trim().toLowerCase();this.paginaActual=1;}
  nuevo():void{this.editando=null;this.nombre='';this.modal=true;}
  editar(r:RegistroSimple):void{this.editando=r;this.nombre=r.nombre;this.modal=true;}
  guardar():void{
    if(!this.nombre.trim()||this.nombre.trim().length>40){this.avisar('Ingrese un nombre válido de máximo 40 caracteres',true);return;}
    this.pedirConfirmacion(this.editando?`Seguro de Modificar datos del ${this.tipo==='roles'?'ROL':'MENÚ'}?`:`Seguro de Adicionar Nuevo ${this.tipo==='roles'?'ROL':'MENÚ'}?`,()=>{
      this.api.guardarGestion(this.tipo,this.nombre.trim(),this.editando?this.id(this.editando):undefined).subscribe({
        next:r=>{this.modal=false;this.avisar(r.mensaje);this.cargar();},
        error:e=>this.avisar(e.error?.mensaje??'No se pudo guardar',true)});
    });
  }
  cambiarEstado(r:RegistroSimple,habilitar:boolean):void{
    const entidad=this.tipo==='roles'?'ROL':'MENÚ';
    this.pedirConfirmacion(habilitar?`Seguro de Habilitar datos del ${entidad}?`:`Seguro de Eliminar datos del ${entidad}?`,()=>{
      this.api.estadoGestion(this.tipo,this.id(r),habilitar).subscribe({next:a=>{this.avisar(a.mensaje);this.cargar();},
        error:e=>this.avisar(e.error?.mensaje??'Error al cambiar estado',true)});
    });
  }
  avisar(m:string,error=false):void{this.mensaje=m;this.error=error;}
}

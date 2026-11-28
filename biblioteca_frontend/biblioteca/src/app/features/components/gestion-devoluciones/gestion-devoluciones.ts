import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ModalMensaje } from '../modal-mensaje/modal-mensaje';
import { fechaIsoDesdeTexto, textoDesdeIso, actualizarEntradaFecha, retrocesoEnFecha, fechaLocalIso } from '../../utils/fecha-manual';
import { BibliotecaApiService, Prestamo, Devolucion } from '../../services/biblioteca-api.service';

@Component({selector:'app-gestion-devoluciones',standalone:true,imports:[FormsModule,ModalMensaje],
 templateUrl:'./gestion-devoluciones.html',styleUrl:'./gestion-devoluciones.css'})
export class GestionDevoluciones implements OnInit, OnChanges {
  @Input() modoAnulacion=false;
  prestamos:Prestamo[]=[]; devoluciones:Devolucion[]=[];
  seleccionado:Prestamo|null=null; seleccionadaDevolucion:Devolucion|null=null; seleccionados:number[]=[];
  desde='';hasta='';desdeTexto='';hastaTexto='';filtro='';busqueda='';inventario:number|null=null;
  estado='P';paginaActual=1;readonly porPagina=10; mensaje='';error=false;
  confirmacion: string|null=null;
  private accionPendiente:(()=>void)|null=null;
  pedirConfirmacion(m:string,accion:()=>void):void{this.confirmacion=m;this.accionPendiente=accion;}
  aceptarConfirmacion():void{const f=this.accionPendiente;this.confirmacion=null;this.accionPendiente=null;f?.();}
  cancelarConfirmacion():void{this.confirmacion=null;this.accionPendiente=null;}
  constructor(private readonly api:BibliotecaApiService){}
  // Al abrir B-13 o B-14 se propone la fecha local de ese día.
  // El historial inicial no se oculta: el rango se aplica solo al pulsar Buscar.
  private fechasDelDia():void {
    const hoy=textoDesdeIso(fechaLocalIso());
    this.desdeTexto=hoy;
    this.hastaTexto=hoy;
    this.desde='';
    this.hasta='';
  }
  ngOnInit():void{this.fechasDelDia();this.cargar();}
  ngOnChanges():void{
    this.fechasDelDia();
    this.paginaActual=1;
    this.estado=this.modoAnulacion?'A':'P';
    this.seleccionadaDevolucion=null;
  }
  cargar():void{
    this.api.prestamos().subscribe({next:r=>{this.prestamos=r;this.paginaActual=1;this.seleccionado=null;},error:e=>this.avisar(e.error?.mensaje??'No se pudieron cargar préstamos',true)});
    this.api.devoluciones().subscribe({next:r=>{this.devoluciones=r;this.seleccionadaDevolucion=null;},error:e=>this.avisar(e.error?.mensaje??'No se pudieron cargar devoluciones',true)});
  }
  get listaPrestamos():Prestamo[]{return this.prestamos.filter(p=>p.estado===1&&
    (!this.busqueda||p.persona.toLowerCase().includes(this.busqueda.toLowerCase()))&&
    (!this.desde||p.fecha>=this.desde)&&(!this.hasta||p.fecha<=this.hasta)&&
    (!this.inventario||p.detalles.some(d=>d.codinv===this.inventario))&&
    (this.estado==='P'?p.detalles.some(x=>x.estado===1):p.detalles.some(x=>x.estado===0)));
  }
  get listaDevoluciones():Devolucion[]{return this.devoluciones.filter(d=>
    (this.estado==='T'||(this.estado==='A'?d.estado===1:d.estado===0))&&
    (!this.busqueda||`${d.nombre} ${d.ap} ${d.am}`.toLowerCase().includes(this.busqueda.toLowerCase()))&&
    (!this.desde||d.fecha>=this.desde)&&(!this.hasta||d.fecha<=this.hasta));}
  get totalPaginas():number{return Math.max(1,Math.ceil((this.modoAnulacion?this.listaDevoluciones:this.listaPrestamos).length/this.porPagina));}
  get paginaPrestamos():Prestamo[]{return this.listaPrestamos.slice((this.paginaActual-1)*this.porPagina,this.paginaActual*this.porPagina);}
  get paginaDevoluciones():Devolucion[]{return this.listaDevoluciones.slice((this.paginaActual-1)*this.porPagina,this.paginaActual*this.porPagina);}
  get paginasVisibles():number[]{return Array.from({length:Math.min(5,this.totalPaginas)},(_,i)=>i+Math.max(1,Math.min(this.paginaActual-2,this.totalPaginas-4)));}
  irPagina(p:number):void{if(p>=1&&p<=this.totalPaginas)this.paginaActual=p;}
  escribirFecha(evento:Event,campo:'desde'|'hasta'):void {
    const texto=actualizarEntradaFecha(evento);
    if(campo==='desde')this.desdeTexto=texto;else this.hastaTexto=texto;
  }
  teclaFecha(evento:KeyboardEvent):void{retrocesoEnFecha(evento);}
  aplicar():void{
    const inicio=fechaIsoDesdeTexto(this.desdeTexto), fin=fechaIsoDesdeTexto(this.hastaTexto);
    if(inicio===null||fin===null){this.avisar('Ingrese fechas válidas en formato DD/MM/AAAA',true);return;}
    if(inicio&&fin&&fin<inicio){this.avisar('La fecha final no puede ser anterior a la inicial',true);return;}
    this.desde=inicio;this.hasta=fin;this.busqueda=this.filtro.trim();this.paginaActual=1;
    this.seleccionado=null;this.seleccionadaDevolucion=null;
  }
  seleccionarDevolucion(d:Devolucion):void{this.seleccionadaDevolucion=d;}

  seleccionar(p:Prestamo):void{this.seleccionado=p;this.seleccionados=[];}
  marcar(id:number,activo:boolean):void{
    this.seleccionados=activo?[...new Set([...this.seleccionados,id])]:this.seleccionados.filter(x=>x!==id);
  }
  guardarDevolucion():void{
    if(!this.seleccionado||!this.seleccionados.length){this.avisar('Seleccione los ejemplares devueltos',true);return;}
    const codp=this.seleccionado.codp, ejemplares=[...this.seleccionados];
    this.pedirConfirmacion('Seguro de Guardar los Ejemplares Devueltos ?',()=>{
      this.api.devolver(codp,ejemplares).subscribe({next:r=>{this.avisar(r.mensaje);this.cargar();},
        error:e=>this.avisar(e.error?.mensaje??'No se pudo registrar la devolución',true)});
    });
  }
  anularDevolucion(d:Devolucion):void{
    this.pedirConfirmacion('Seguro de Eliminar los Datos de la Devolución ?',()=>{
      this.api.anularDevolucion(d.codd).subscribe({next:r=>{this.avisar(r.mensaje);this.cargar();},
        error:e=>this.avisar(e.error?.mensaje??'No se pudo anular la devolución',true)});
    });
  }
  avisar(m:string,error=false):void{this.mensaje=m;this.error=error;}
}

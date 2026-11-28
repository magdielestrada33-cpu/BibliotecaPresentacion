import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ModalMensaje } from '../modal-mensaje/modal-mensaje';
import { fechaIsoDesdeTexto, textoDesdeIso, actualizarEntradaFecha, retrocesoEnFecha, fechaLocalIso } from '../../utils/fecha-manual';
import { BibliotecaApiService, Ejemplar, Prestamo, Lector } from '../../services/biblioteca-api.service';

@Component({selector:'app-gestion-prestamos',standalone:true,imports:[FormsModule,ModalMensaje],
 templateUrl:'./gestion-prestamos.html',styleUrl:'./gestion-prestamos.css'})
export class GestionPrestamos implements OnInit {
  prestamos:Prestamo[]=[]; libres:Ejemplar[]=[]; seleccionado:Prestamo|null=null;
  filtro=''; buscado=''; desde=''; hasta=''; desdeTexto=''; hastaTexto=''; estado='A';
  paginaActual=1;readonly porPagina=15;modal=false; mensaje='';error=false; nuevoInventario=0;
  lectores:Lector[]=[]; filas:number[]=[0]; fechaTransaccion=''; fechaRegistroTexto=''; finiTexto=''; ffinTexto='';
  formulario:{ci:number|null;fini:string;ffin:string;tipopres:number;ejemplares:number[]}={ci:null,fini:'',ffin:'',tipopres:1,ejemplares:[]};
  confirmacion: string | null = null;
  private accionPendiente: (()=>void)|null = null;
  pedirConfirmacion(mensaje:string, accion:()=>void):void { this.confirmacion=mensaje;this.accionPendiente=accion; }
  aceptarConfirmacion():void { const f=this.accionPendiente;this.confirmacion=null;this.accionPendiente=null;f?.(); }
  cancelarConfirmacion():void {this.confirmacion=null;this.accionPendiente=null;}
  constructor(private readonly api:BibliotecaApiService){}
  ngOnInit():void {
    // Mostrar la fecha local actual cada vez que el usuario entra a Gestión Préstamos.
    // El rango se aplica al pulsar Buscar para que el listado inicial siga mostrando
    // el historial completo, como exige la pantalla B-12 del PDF.
    const hoy = fechaLocalIso();
    this.desdeTexto = textoDesdeIso(hoy);
    this.hastaTexto = textoDesdeIso(hoy);
    this.cargar();
  }
  cargar():void{this.api.prestamos().subscribe({next:r=>{this.prestamos=r;this.paginaActual=1;},error:e=>this.avisar(e.error?.mensaje??'No se pudieron cargar los préstamos',true)});}
  get filtrados():Prestamo[]{return this.prestamos.filter(p=>
    (this.estado==='T'||(this.estado==='A'?p.estado===1:p.estado===0))&&
    (!this.buscado||p.persona.toLowerCase().includes(this.buscado.toLowerCase()))&&
    (!this.desde||p.fecha>=this.desde)&&(!this.hasta||p.fecha<=this.hasta));}
  get totalPaginas():number{return Math.max(1,Math.ceil(this.filtrados.length/this.porPagina));}
  get pagina():Prestamo[]{return this.filtrados.slice((this.paginaActual-1)*this.porPagina,this.paginaActual*this.porPagina);}
  get paginasVisibles():number[]{return Array.from({length:Math.min(5,this.totalPaginas)},(_,i)=>i+Math.max(1,Math.min(this.paginaActual-2,this.totalPaginas-4)));}
  irPagina(n:number):void{if(n>=1&&n<=this.totalPaginas)this.paginaActual=n;}
  aplicar():void{
    const inicio=fechaIsoDesdeTexto(this.desdeTexto), fin=fechaIsoDesdeTexto(this.hastaTexto);
    if(inicio===null||fin===null){this.avisar('Escriba una fecha válida con formato DD/MM/AAAA',true);return;}
    if(inicio && fin && fin<inicio){this.avisar('La fecha final no puede ser anterior a la inicial',true);return;}
    this.desde=inicio;this.hasta=fin;this.buscado=this.filtro.trim();this.paginaActual=1;
  }
  /** Se escribe DD/MM/AAAA sin forzar selecciones del navegador. */
  fechaTexto(iso:string):string{return textoDesdeIso(iso);}
  agregarFila():void{this.filas.push(0);}
  quitarFila(i:number):void{this.filas.splice(i,1);if(!this.filas.length)this.filas.push(0);this.actualizarSeleccionados();}
  cambiarFila(i:number,id:number):void{
    if(id && this.filas.some((x,j)=>j!==i&&x===id)){this.avisar('El ejemplar ya está en otra fila',true);return;}
    this.filas[i]=id;this.actualizarSeleccionados();
  }
  opcionesFila(i:number):Ejemplar[]{return this.libres.filter(e=>!this.filas.includes(e.codinv)||this.filas[i]===e.codinv);}
  private actualizarSeleccionados():void{this.formulario.ejemplares=this.filas.filter(x=>x>0);}
  nombreLector(l:Lector):string{return [l.nombre,l.ap,l.am].filter(Boolean).join(' ');}
  /** Máscara DD/MM/AAAA para los campos de filtro y del formulario. */
  escribirFecha(evento:Event, campo:'desde'|'hasta'|'fecha'|'inicio'|'fin'):void {
    const texto=actualizarEntradaFecha(evento);
    switch(campo){
      case 'desde': this.desdeTexto=texto; break;
      case 'hasta': this.hastaTexto=texto; break;
      case 'fecha': this.fechaRegistroTexto=texto; this.fechaTransaccion=fechaIsoDesdeTexto(texto)||''; break;
      case 'inicio': this.finiTexto=texto; this.formulario.fini=fechaIsoDesdeTexto(texto)||''; break;
      case 'fin': this.ffinTexto=texto; this.formulario.ffin=fechaIsoDesdeTexto(texto)||''; break;
    }
  }
  teclaFecha(evento:KeyboardEvent):void { retrocesoEnFecha(evento); }
  seleccionarFecha(campo:'fecha'|'inicio'|'fin', iso:string):void {
    const texto=textoDesdeIso(iso);
    if(campo==='fecha'){this.fechaRegistroTexto=texto;this.fechaTransaccion=iso;}
    else if(campo==='inicio'){this.finiTexto=texto;this.formulario.fini=iso;}
    else {this.ffinTexto=texto;this.formulario.ffin=iso;}
  }
  abrirCalendario(input:HTMLInputElement):void {
    try { input.showPicker(); } catch { input.focus(); input.click(); }
  }

  nuevo():void{
    const hoy = new Date();
    const limite = new Date(hoy.getFullYear(),hoy.getMonth(),hoy.getDate()+7);
    const fecha = fechaLocalIso(hoy), fin = fechaLocalIso(limite);
    this.formulario={ci:null,fini:fecha,ffin:fin,tipopres:1,ejemplares:[]};
    this.fechaTransaccion=fecha;
    this.fechaRegistroTexto=textoDesdeIso(fecha);
    this.finiTexto=textoDesdeIso(fecha);
    this.ffinTexto=textoDesdeIso(fin);
    this.nuevoInventario=0;this.filas=[0];this.libres=[];this.lectores=[];
    this.api.libres().subscribe({next:r=>this.libres=r,
      error:e=>this.avisar(e.error?.mensaje??'No se pudieron cargar los ejemplares libres',true)});
    this.api.lectoresActivos().subscribe({next:r=>this.lectores=r,
      error:e=>this.avisar(e.error?.mensaje??'No se pudieron cargar los estudiantes. Regístrelos como Público en Gestión de Usuarios.',true)});
    this.modal=true;
  }
  marcar(id:number,activo:boolean):void{
    this.formulario.ejemplares=activo?[...new Set([...this.formulario.ejemplares,id])]:this.formulario.ejemplares.filter(x=>x!==id);
  }
  get ejemplaresSeleccionados():Ejemplar[]{return this.formulario.ejemplares.map(id=>this.libres.find(x=>x.codinv===id)).filter((x):x is Ejemplar=>!!x);}
  agregarEjemplar():void {
    if(!this.nuevoInventario) {this.avisar('Seleccione un ejemplar libre',true);return;}
    if(this.formulario.ejemplares.includes(this.nuevoInventario)){this.avisar('Este ejemplar ya está seleccionado',true);return;}
    this.marcar(this.nuevoInventario,true);this.nuevoInventario=0;
  }
  quitarEjemplar(id:number):void {this.marcar(id,false);}
  guardar():void{
    const d=this.formulario;
    const ci=d.ci;
    const fecha=fechaIsoDesdeTexto(this.fechaRegistroTexto);
    const inicio=fechaIsoDesdeTexto(this.finiTexto), fin=fechaIsoDesdeTexto(this.ffinTexto);
    if(!fecha || !inicio || !fin){this.avisar('Indique las tres fechas válidas en formato DD/MM/AAAA',true);return;}
    this.fechaTransaccion=fecha;
    d.fini=inicio;d.ffin=fin;
    if(ci===null||ci<=0||!d.fini||!d.ffin||!this.fechaTransaccion||d.ejemplares.length===0||this.filas.some(x=>!x)){
      this.avisar('Seleccione un estudiante, complete las fechas y todos los ejemplares',true);return;
    }
    if(d.ffin<d.fini){this.avisar('Fecha final anterior a inicial',true);return;}
    this.pedirConfirmacion('Seguro de Guardar el Préstamo ?',()=>{
      this.api.crearPrestamo({ci,fecha:this.fechaTransaccion,fini:d.fini,ffin:d.ffin,tipopres:d.tipopres,ejemplares:d.ejemplares}).subscribe({
        next:r=>{this.modal=false;this.avisar(r.mensaje);this.cargar();},
        error:e=>this.avisar(e.error?.mensaje??'No se pudo registrar el préstamo',true)});
    });
  }
  anular(p:Prestamo):void{
    this.pedirConfirmacion('Seguro de Eliminar el Préstamo ?',()=>{
      this.api.anularPrestamo(p.codp).subscribe({next:r=>{this.avisar(r.mensaje);this.cargar();this.seleccionado=null;},
        error:e=>this.avisar(e.error?.mensaje??'No se pudo anular el préstamo',true)});
    });
  }
  imprimir(p:Prestamo):void{
    const w=window.open('','_blank');if(!w)return;
    const limpiar=(s:unknown)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]||c));
    w.document.write(`<html><head><title>Comprobante de préstamo</title></head><body><h2>Comprobante de préstamo Nº ${p.codp}</h2><p>Persona: ${limpiar(p.persona)} / CI: ${p.ci}</p><p>Desde ${p.fini} hasta ${p.ffin}</p><ul>${p.detalles.map(e=>`<li>${e.codinv}: ${limpiar(e.titulo)}</li>`).join('')}</ul></body></html>`);w.document.close();w.print();
  }
  avisar(m:string,error=false):void{this.mensaje=m;this.error=error;}
}

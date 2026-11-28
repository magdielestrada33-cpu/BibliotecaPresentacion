import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ModalMensaje } from '../modal-mensaje/modal-mensaje';
import { BibliotecaApiService, Ejemplar, Texto } from '../../services/biblioteca-api.service';

@Component({ selector:'app-gestion-ejemplares', standalone:true, imports:[FormsModule,ModalMensaje],
 templateUrl:'./gestion-ejemplares.html', styleUrl:'./gestion-ejemplares.css' })
export class GestionEjemplares implements OnInit {
  textos:Texto[]=[]; ejemplares:Ejemplar[]=[]; codt=0; estado='A';
  areas:{coda:number;nombre:string}[]=[]; editoriales:{code:number;nombre:string}[]=[];
  tipos:{codtipo:number;nombre:string}[]=[];
  filtroTexto=''; filtroAplicado=''; area=0; editorial=0; tipo=0; estadoTexto='A'; paginaTextos=1;
  paginaActual=1;readonly porPagina=10;
  modo:'nuevo'|'editar'|null=null; anterior=0; codigo=0; mensaje=''; error=false;
  confirmacion: string | null = null;
  private accionPendiente: (()=>void)|null = null;
  pedirConfirmacion(mensaje:string, accion:()=>void):void { this.confirmacion=mensaje;this.accionPendiente=accion; }
  aceptarConfirmacion():void { const f=this.accionPendiente;this.confirmacion=null;this.accionPendiente=null;f?.(); }
  cancelarConfirmacion():void {this.confirmacion=null;this.accionPendiente=null;}
  constructor(private readonly api:BibliotecaApiService){}
  ngOnInit():void {
    this.api.listarTextos().subscribe({next:r=>this.textos=r,error:()=>this.avisar('No se pudo cargar los textos',true)});
    this.api.listarAreas().subscribe({next:r=>this.areas=r,error:()=>this.avisar('No se pudieron cargar las áreas',true)});
    this.api.listarEditoriales().subscribe({next:r=>this.editoriales=r,error:()=>this.avisar('No se pudieron cargar las editoriales',true)});
    this.api.listarTipos().subscribe({next:r=>this.tipos=r,error:()=>this.avisar('No se pudieron cargar los tipos',true)});
  }
  get textosFiltrados():Texto[]{return this.textos.filter(t=>
    (this.estadoTexto==='T'||(this.estadoTexto==='A'?t.estado===1:t.estado===0)) &&
    (!this.area||t.coda===this.area)&&(!this.editorial||t.code===this.editorial)&&
    (!this.tipo||t.tipos.some(x=>x.codtipo===this.tipo)) &&
    (!this.filtroAplicado||t.titulo.toLowerCase().includes(this.filtroAplicado)));
  }
  get totalPaginasTextos():number{return Math.max(1,Math.ceil(this.textosFiltrados.length/10));}
  get paginaListaTextos():Texto[]{return this.textosFiltrados.slice((this.paginaTextos-1)*10,this.paginaTextos*10);}
  get paginasVisiblesTextos():number[]{return Array.from({length:Math.min(5,this.totalPaginasTextos)},(_,i)=>i+Math.max(1,Math.min(this.paginaTextos-2,this.totalPaginasTextos-4)));}
  filtrarTextos():void {this.filtroAplicado=this.filtroTexto.trim().toLowerCase();this.paginaTextos=1;}
  cambiarFiltroTextos():void {this.paginaTextos=1;}
  irPaginaTextos(p:number):void{if(p>=1&&p<=this.totalPaginasTextos)this.paginaTextos=p;}
  seleccionarTexto(t:Texto):void{this.codt=t.codt;this.modo=null;this.cargar();}
  nombresTipos(t:Texto):string{return t.tipos.map(x=>this.tipos.find(y=>y.codtipo===x.codtipo)?.nombre||String(x.codtipo)).join(', ');}
  cargar():void {this.api.ejemplares(this.codt).subscribe({next:r=>{this.ejemplares=r;this.paginaActual=1;},error:e=>this.avisar(e.error?.mensaje??'Error al cargar ejemplares',true)});}
  get filtradas():Ejemplar[]{return this.ejemplares.filter(e=>this.estado==='T'||(this.estado==='A'?e.estado===1:e.estado===0));}
  get totalPaginas():number{return Math.max(1,Math.ceil(this.filtradas.length/this.porPagina));}
  get pagina():Ejemplar[]{return this.filtradas.slice((this.paginaActual-1)*this.porPagina,this.paginaActual*this.porPagina);}
  get paginasVisibles():number[]{return Array.from({length:Math.min(5,this.totalPaginas)},(_,i)=>i+Math.max(1,Math.min(this.paginaActual-2,this.totalPaginas-4)));}
  irPagina(p:number):void{if(p>=1&&p<=this.totalPaginas)this.paginaActual=p;}
  nuevo():void{if(!this.codt){this.avisar('Seleccione primero un texto',true);return;} this.modo='nuevo';this.codigo=0;}
  editar(e:Ejemplar):void{this.modo='editar';this.anterior=e.codinv;this.codigo=e.codinv;}
  guardar():void{
    if(this.codigo<=0){this.avisar('Ingrese un número de inventario válido',true);return;}
    this.pedirConfirmacion(this.modo==='nuevo'?'Seguro de Adicionar el Ejemplar ?':'Seguro de Modificar Datos del Ejemplar ?',()=>{
      const pet=this.modo==='nuevo'?this.api.crearEjemplar(this.codigo,this.codt):this.api.editarEjemplar(this.anterior,this.codigo);
      pet.subscribe({next:r=>{this.modo=null;this.avisar(r.mensaje);this.cargar();},error:e=>this.avisar(e.error?.mensaje??'No se pudo guardar el ejemplar',true)});
    });
  }
  cambiarEstado(e:Ejemplar,habilitar:boolean):void{
    this.pedirConfirmacion(habilitar?'Seguro de Habilitar el Ejemplar ?':'Seguro de Eliminar el Ejemplar ?',()=>{
      this.api.estadoEjemplar(e.codinv,habilitar).subscribe({next:r=>{this.avisar(r.mensaje);this.cargar();},error:x=>this.avisar(x.error?.mensaje??'Error al cambiar estado',true)});
    });
  }
  avisar(m:string,error=false):void{this.mensaje=m;this.error=error;}
}

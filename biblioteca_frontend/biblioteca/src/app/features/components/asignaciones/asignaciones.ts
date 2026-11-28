import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BibliotecaApiService, Opcion } from '../../services/biblioteca-api.service';

@Component({selector:'app-asignaciones',standalone:true,imports:[FormsModule],
 templateUrl:'./asignaciones.html',styleUrl:'./asignaciones.css'})
export class Asignaciones implements OnInit, OnChanges {
  @Input() tipo:'mepro'|'rolme'|'rolusu'='mepro';
  padres:Record<string,string|number>[]=[];hijos:Opcion[]=[];asignados:number[]=[];
  seleccionado=''; filtroPadres='';filtroHijos='';filtro='T';paginaPadres=1;paginaHijos=1;
  mensaje='';error=false;
  constructor(private readonly api:BibliotecaApiService){}
  ngOnInit():void{this.cargar();}
  ngOnChanges():void{this.seleccionado='';this.paginaPadres=1;this.paginaHijos=1;this.cargar();}
  cargar():void{this.api.asignaciones(this.tipo,this.seleccionado).subscribe({next:r=>{
    this.padres=r.padres;this.hijos=r.hijos;this.asignados=r.asignados;
    // Los filtros SI/NO pueden reducir páginas tras asignar o quitar un elemento.
    this.paginaPadres=Math.min(this.paginaPadres,this.totalPadres);
    this.paginaHijos=Math.min(this.paginaHijos,this.totalHijos);
  },error:e=>this.avisar(e.error?.mensaje??'No se pudieron cargar asignaciones',true)});}
  get titulo():string{return this.tipo==='mepro'?'Asignar Procesos a un Menú':this.tipo==='rolme'?'Asignar Menús a un Rol':'Asignar Roles a un Usuario';}
  get padreLabel():string{return this.tipo==='mepro'?'Menú':this.tipo==='rolme'?'Rol':'Usuario';}
  get hijoLabel():string{return this.tipo==='mepro'?'Proceso':this.tipo==='rolme'?'Menú':'Rol';}
  idPadre(p:Record<string,string|number>):string {
    return String(p['id']??p['codm']??p['codr']??p['login']??'');
  }
  nombrePadre(p:Record<string,string|number>):string{return String(p['nombre']??p['login']??'');}
  get padresFiltrados():Record<string,string|number>[]{return this.padres.filter(p=>this.nombrePadre(p).toLowerCase().includes(this.filtroPadres.toLowerCase()));}
  get hijosFiltrados():Opcion[]{return this.hijos.filter(h=>h.nombre.toLowerCase().includes(this.filtroHijos.toLowerCase())&&
    (this.filtro==='T'||this.filtro===''||(this.filtro==='S'?this.asignados.includes(h.id):!this.asignados.includes(h.id))));}
  get padresPagina():Record<string,string|number>[]{return this.padresFiltrados.slice((this.paginaPadres-1)*10,this.paginaPadres*10);}
  get hijosPagina():Opcion[]{return this.hijosFiltrados.slice((this.paginaHijos-1)*10,this.paginaHijos*10);}
  get totalPadres():number{return Math.max(1,Math.ceil(this.padresFiltrados.length/10));}
  get totalHijos():number{return Math.max(1,Math.ceil(this.hijosFiltrados.length/10));}
  paginasPadres():number[]{const inicio=Math.max(1,Math.min(this.paginaPadres-2,this.totalPadres-4));return Array.from({length:Math.min(5,this.totalPadres)},(_,i)=>inicio+i);}
  paginasHijos():number[]{const inicio=Math.max(1,Math.min(this.paginaHijos-2,this.totalHijos-4));return Array.from({length:Math.min(5,this.totalHijos)},(_,i)=>inicio+i);}
  irPadres(n:number):void{if(n>=1 && n<=this.totalPadres)this.paginaPadres=n;}
  irHijos(n:number):void{if(n>=1 && n<=this.totalHijos)this.paginaHijos=n;}
  seleccionarPadre(id:string):void{this.seleccionado=id;this.paginaHijos=1;this.cargar();}
  cambiarAsignacion(hijo:Opcion,checked:boolean):void{
    if(!this.seleccionado)return;
    this.api.asignar(this.tipo,this.seleccionado,hijo.id,checked).subscribe({
      next:r=>{this.avisar(r.mensaje);this.cargar();},
      error:e=>{this.avisar(e.error?.mensaje??'No se pudo guardar la asignación',true);this.cargar();}
    });
  }
  avisar(m:string,error=false):void{this.mensaje=m;this.error=error;}
}

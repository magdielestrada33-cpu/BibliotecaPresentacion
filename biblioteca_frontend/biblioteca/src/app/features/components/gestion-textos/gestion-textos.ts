import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ModalMensaje } from '../modal-mensaje/modal-mensaje';
import { BibliotecaApiService, Texto, TextoRequest, TipoTexto, AutorTexto, TipoDocumento } from '../../services/biblioteca-api.service';

@Component({ selector: 'app-gestion-textos', standalone: true, imports: [FormsModule,ModalMensaje],
  templateUrl: './gestion-textos.html', styleUrl: './gestion-textos.css' })
export class GestionTextos implements OnInit {
  textos: Texto[] = [];
  areas: { coda: number; nombre: string; estado: number }[] = [];
  editoriales: { code: number; nombre: string; estado: number }[] = [];
  tipos: TipoTexto[] = [];
  autores: AutorTexto[] = [];
  filtro = ''; filtroAplicado = ''; area = 0; editorial = 0; tipo = 0; estado = 'A';
  paginaActual = 1; readonly porPagina = 15;
  editando: number | null = null; modal = false; mensaje = ''; error = false; subiendo = false;
  private subidasPendientes = 0;
  autorNuevo=0; tipoNuevo=0; grupoTipo=0;
  formulario: TextoRequest = this.formularioVacio();

  confirmacion: string | null = null;
  private accionPendiente: (() => void) | null = null;
  pedirConfirmacion(mensaje: string, accion: () => void): void {
    this.confirmacion = mensaje;
    this.accionPendiente = accion;
  }
  aceptarConfirmacion(): void {
    const accion = this.accionPendiente;
    this.confirmacion = null;
    this.accionPendiente = null;
    accion?.();
  }
  cancelarConfirmacion(): void { this.accionPendiente = null; this.confirmacion = null; }
  constructor(private readonly api: BibliotecaApiService) {}
  ngOnInit(): void {
    this.cargar();
    this.api.listarAreas().subscribe({ next: r => this.areas=r, error: () => this.avisar('No se pudieron cargar las áreas',true) });
    this.api.listarEditoriales().subscribe({ next: r => this.editoriales=r, error: () => this.avisar('No se pudieron cargar las editoriales',true) });
    this.api.listarTipos().subscribe({ next: r => this.tipos=r, error: () => this.avisar('No se pudieron cargar los tipos',true) });
    this.api.listarAutores().subscribe({ next: r => this.autores=r, error: () => this.avisar('No se pudieron cargar los autores',true) });
  }
  private formularioVacio(): TextoRequest {
    return { titulo:'', resumen:'', isbn:'', edicion:null, fechapub:null, coda:0, code:0, autores:[], tipos:[] };
  }
  cargar(): void {
    this.api.listarTextos().subscribe({ next: datos => { this.textos=datos; this.ajustarPagina(); },
      error: e => this.avisar(e.error?.mensaje ?? 'Error al obtener los textos',true) });
  }
  aplicarFiltro(): void { this.filtroAplicado=this.filtro.trim().toLocaleLowerCase(); this.paginaActual=1; }
  cambiarFiltro(): void { this.paginaActual=1; }
  get filtradas(): Texto[] {
    return this.textos.filter(t =>
      (this.estado==='T' || (this.estado==='A' ? t.estado===1 : t.estado===0)) &&
      (!this.area || t.coda===this.area) && (!this.editorial || t.code===this.editorial) &&
      (!this.tipo || t.tipos.some(x=>x.codtipo===this.tipo)) &&
      (!this.filtroAplicado || t.titulo.toLowerCase().includes(this.filtroAplicado)
        || t.autores.some(id => { const a=this.autores.find(x=>x.coda===id);
          return a && `${a.nombre} ${a.ap} ${a.am||''}`.toLocaleLowerCase().includes(this.filtroAplicado); })));
  }
  get totalPaginas(): number { return Math.max(1,Math.ceil(this.filtradas.length/this.porPagina)); }
  get pagina(): Texto[] { return this.filtradas.slice((this.paginaActual-1)*this.porPagina,this.paginaActual*this.porPagina); }
  get paginasVisibles(): number[] { return Array.from({length: Math.min(5,this.totalPaginas)},(_,i)=>i+Math.max(1,Math.min(this.paginaActual-2,this.totalPaginas-4))); }
  irPagina(p:number): void { if (p>=1 && p<=this.totalPaginas) this.paginaActual=p; }
  private ajustarPagina(): void { this.paginaActual=Math.min(this.paginaActual,this.totalPaginas); }
  nuevo(): void { this.editando=null; this.formulario=this.formularioVacio(); this.autorNuevo=0;this.tipoNuevo=0;this.grupoTipo=0;this.modal=true; }
  editar(t:Texto): void {
    this.editando=t.codt;
    this.formulario={titulo:t.titulo,resumen:t.resumen||'',isbn:t.isbn||'',edicion:t.edicion,
      fechapub:t.fechapub?t.fechapub.slice(0,10):null,coda:t.coda,code:t.code,
      autores:[...t.autores],tipos:t.tipos.map(x=>({...x}))};
    this.autorNuevo=0; this.tipoNuevo=0; this.grupoTipo=this.tipos.find(x=>x.codtipo===this.formulario.tipos[0]?.codtipo)?.sw??0;
    this.modal=true;
  }
  autorMarcado(id:number):boolean { return this.formulario.autores.includes(id); }
  cambiarAutor(id:number,checked:boolean):void {
    this.formulario.autores=checked ? [...new Set([...this.formulario.autores,id])]
      : this.formulario.autores.filter(x=>x!==id);
  }
  tipoMarcado(id:number):boolean { return this.formulario.tipos.some(x=>x.codtipo===id); }
  cambiarTipo(id:number,checked:boolean):void {
    this.formulario.tipos=checked ? [...this.formulario.tipos,{codtipo:id,docum:null}]
      : this.formulario.tipos.filter(x=>x.codtipo!==id);
  }
  get tiposDelGrupo():TipoTexto[]{return this.tipos.filter(t=>t.estado===1&&t.sw===Number(this.grupoTipo));}
  get autoresAgregados():AutorTexto[]{return this.formulario.autores.map(id=>this.autores.find(a=>a.coda===id)).filter((a):a is AutorTexto=>!!a);}
  agregarAutor():void {
    if (!this.autorNuevo) {this.avisar('Seleccione un autor',true);return;}
    this.cambiarAutor(this.autorNuevo,true); this.autorNuevo=0;
  }
  agregarTipo():void {
    if (!this.tipoNuevo) {this.avisar('Seleccione un tipo',true);return;}
    if (!this.tipoMarcado(this.tipoNuevo)) this.cambiarTipo(this.tipoNuevo,true);
    this.tipoNuevo=0;
  }
  quitarTipo(id:number):void{this.cambiarTipo(id,false);}
  documentoRequerido(id:number):boolean{return this.tipos.some(t=>t.codtipo===id&&t.sw===1);}
  nombreTipo(id:number):string{return this.tipos.find(t=>t.codtipo===id)?.nombre || String(id);}
  documentoDelTipo(id:number):string {return this.formulario.tipos.find(x=>x.codtipo===id)?.docum||'';}
  subirArchivo(id:number,event:Event):void {
    const input=event.target as HTMLInputElement;
    const archivo=input.files?.[0];
    if (!archivo) return;
    // Algunos navegadores de Windows no informan el MIME aunque el archivo sea .pdf.
    // El backend verifica además la firma binaria %PDF- antes de almacenarlo.
    if ((!archivo.name.toLowerCase().endsWith('.pdf') && archivo.type!=='application/pdf') ||
        archivo.size===0 || archivo.size>10*1024*1024) {
      this.avisar('Seleccione un archivo PDF de máximo 10 MB',true); input.value=''; return;
    }
    this.subidasPendientes++;
    this.subiendo=true;
    this.api.subirDocumento(archivo).subscribe({
      next: r => {
        this.formulario.tipos=this.formulario.tipos.map(x=>x.codtipo===id?{...x,docum:r.docum}:x);
        this.subidasPendientes--;
        this.subiendo=this.subidasPendientes>0;
      },
      error: e => {
        this.subidasPendientes--;
        this.subiendo=this.subidasPendientes>0;
        this.avisar(e.error?.mensaje??'No se pudo subir el PDF',true);
      }
    });
  }
  guardar():void {
    const f=this.formulario;
    if (!f.titulo.trim() || !f.coda || !f.code || !f.tipos.length) {
      this.avisar('Complete título, área, editorial y al menos un tipo',true);return;
    }
    if (this.subiendo) { this.avisar('Termine de subir el archivo PDF',true);return; }
    const sinDocumento = f.tipos.some(item =>
      this.tipos.some(t => t.codtipo===item.codtipo && t.sw===1) && !item.docum);
    if (sinDocumento) {
      this.avisar('Debe subir un documento PDF para cada tipo de texto digital',true);
      return;
    }
    this.pedirConfirmacion(this.editando===null?'Seguro de Guardar Datos del Texto ?':'Seguro de Modificar Datos del Texto ?',()=>{
      const id=this.editando;
      this.api.guardarTexto(f,id===null?undefined:id).subscribe({
        next:r=>{this.modal=false;this.avisar(r.mensaje);this.cargar();},
        error:e=>this.avisar(e.error?.mensaje??'No se pudo guardar el texto',true)
      });
    });
  }
  estadoTexto(t:Texto, habilitar:boolean):void {
    this.pedirConfirmacion(habilitar?'Seguro de Habilitar Datos del Texto ?':'Seguro de Eliminar Datos del Texto ?',()=>{
      this.api.estadoTexto(t.codt,habilitar).subscribe({next:r=>{this.avisar(r.mensaje);this.cargar();},
        error:e=>this.avisar(e.error?.mensaje??'No se pudo actualizar el texto',true)});
    });
  }
  nombresTipos(t:Texto):string { return t.tipos.map(x => this.tipos.find(y => y.codtipo===x.codtipo)?.nombre || String(x.codtipo)).join(', '); }
  imprimir(t:Texto):void {
    const ventana=window.open('','_blank'); if(!ventana)return;
    const esc=(x:unknown)=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]||c));
    ventana.document.write(`<html><head><title>Detalle de texto</title></head><body><h2>Datos del texto</h2><p><b>Título:</b> ${esc(t.titulo)}</p><p><b>Área:</b> ${esc(t.area)}</p><p><b>Editorial:</b> ${esc(t.editorial)}</p><p><b>ISBN:</b> ${esc(t.isbn)}</p><p><b>Resumen:</b> ${esc(t.resumen)}</p></body></html>`);
    ventana.document.close();ventana.print();
  }
  avisar(mensaje:string,error=false):void {this.mensaje=mensaje;this.error=error;}
}

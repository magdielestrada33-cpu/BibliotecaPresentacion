import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { BibliotecaApiService, FilaCatalogo } from '../../services/biblioteca-api.service';

@Component({selector:'app-busqueda-catalogo',standalone:true,imports:[FormsModule],
 templateUrl:'./busqueda-catalogo.html',styleUrl:'./busqueda-catalogo.css'})
export class BusquedaCatalogo implements OnInit, OnDestroy {
  resultados:FilaCatalogo[]=[];areas:{coda:number;nombre:string}[]=[];
  editoriales:{code:number;nombre:string}[]=[];tipos:{codtipo:number;nombre:string}[]=[];
  texto='';titulo='';autor='';area=0;editorial=0;tipo=0;pagina=1;readonly porPagina=10;
  pdf:SafeResourceUrl|null=null;pdfNombre='';pdfCargando=false; mensaje=''; error=false;
  private pdfUrl: string | null = null;
  private descarga: Subscription | null = null;
  constructor(private readonly api:BibliotecaApiService,private readonly sanitizer:DomSanitizer){}
  ngOnInit():void{
    this.api.opcionesCatalogo().subscribe({next:r=>{this.areas=r.areas;this.editoriales=r.editoriales;this.tipos=r.tipos;},error:()=>this.avisar('Error al cargar los filtros',true)});
    this.buscar();
  }
  buscar():void {
    this.cerrarPDF();
    this.texto = this.titulo.trim() || this.autor.trim();
    this.api.buscarCatalogo(this.texto,this.area,this.editorial,this.tipo).subscribe({
      next:r=>{
        const titulo=this.titulo.trim().toLowerCase();const autor=this.autor.trim().toLowerCase();
        this.resultados=r.filter(item=>(!titulo||item.titulo.toLowerCase().includes(titulo))&&
          (!autor||item.autores.toLowerCase().includes(autor)));
        this.pagina=1;
      },
      error:e=>this.avisar(e.error?.mensaje??'No se pudo consultar el catálogo',true)});
  }
  get totalPaginas():number{return Math.max(1,Math.ceil(this.resultados.length/this.porPagina));}
  get paginasVisibles():number[]{const inicio=Math.max(1,Math.min(this.pagina-2,this.totalPaginas-4)); return Array.from({length:Math.min(5,this.totalPaginas)},(_,i)=>inicio+i);}
  get visibles():FilaCatalogo[]{return this.resultados.slice((this.pagina-1)*this.porPagina,this.pagina*this.porPagina);}
  abrirPDF(nombre:string):void {
    if (!/^[a-zA-Z0-9_-]{1,185}\.pdf$/.test(nombre)) {
      this.avisar('El nombre del documento no es válido.', true);
      return;
    }
    this.cerrarPDF();
    this.mensaje = '';
    this.error = false;
    this.pdfCargando = true;
    // Descargamos el archivo mediante HttpClient para abrir un blob: URL del
    // propio navegador. Un iframe directo hacia Spring Boot en otro puerto
    // puede ser bloqueado por X-Frame-Options: DENY de Spring Security.
    this.descarga = this.api.descargarDocumento(nombre).subscribe({
      next: archivo => {
        this.pdfCargando = false;
        if (!archivo.size || (archivo.type && !archivo.type.toLowerCase().includes('pdf'))) {
          this.avisar('El servidor no devolvió un documento PDF válido.', true);
          return;
        }
        this.pdfUrl = URL.createObjectURL(archivo);
        this.pdfNombre = nombre;
        this.pdf = this.sanitizer.bypassSecurityTrustResourceUrl(this.pdfUrl);
      },
      error: e => {
        this.pdfCargando = false;
        this.avisar(e.status === 404
          ? 'El PDF no se encuentra en el servidor. Compruebe que el archivo fue subido y sigue en uploads/documentos del backend.'
          : 'No se pudo cargar el PDF. Verifique el servidor y vuelva a intentarlo.', true);
      },
    });
  }

  cerrarPDF(): void {
    this.descarga?.unsubscribe();
    this.descarga = null;
    this.pdf = null;
    this.pdfNombre = '';
    this.pdfCargando = false;
    if (this.pdfUrl) URL.revokeObjectURL(this.pdfUrl);
    this.pdfUrl = null;
  }

  ngOnDestroy(): void { this.cerrarPDF(); }

  avisar(m:string,error=false):void{this.mensaje=m;this.error=error;}
}
